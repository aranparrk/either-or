package com.eitheror.backend.service;

import com.eitheror.backend.dto.TourDetailResDto;
import com.eitheror.backend.dto.TourResDto;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.HtmlUtils;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class TravelAssistantService {
    private static final String NATIONWIDE = "전국";
    private static final int MAX_CANDIDATES = 8;

    private final TourService tourService;
    private final RestClient aiClient;

    public TravelAssistantService(
            TourService tourService,
            @Value("${ai.service.url:http://127.0.0.1:8000}") String aiServiceUrl
    ) {
        this.tourService = tourService;
        var requestFactory = new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_1_1)
                .connectTimeout(Duration.ofSeconds(3))
                .build());
        requestFactory.setReadTimeout(Duration.ofSeconds(30));
        aiClient = RestClient.builder().baseUrl(aiServiceUrl).requestFactory(requestFactory).build();
    }

    public Reply chat(Question question) {
        SearchPlan plan = ask("/travel/plan", question, SearchPlan.class);
        if (!plan.clarification().isBlank()) {
            return new Reply(plan.clarification(), List.of());
        }
        if (plan.region().isBlank() || plan.region().length() > 60) {
            return new Reply("어느 지역을 여행하고 싶으세요?", List.of());
        }

        List<GroundedSpot> spots = findSpots(plan);
        if (spots.isEmpty()) {
            return new Reply("관광지 자료에서 맞는 장소를 찾지 못했어요. 가까운 지역이나 원하는 활동을 조금 더 알려주세요.", List.of());
        }

        List<Candidate> candidates = spots.stream().map(GroundedSpot::candidate).toList();
        Answer answer = ask("/travel/answer", new AnswerRequest(question, plan, candidates), Answer.class);
        return groundedReply(answer, spots);
    }

    private List<GroundedSpot> findSpots(SearchPlan plan) {
        boolean nationwide = NATIONWIDE.equals(plan.region().strip());
        var keywords = new LinkedHashSet<String>();
        plan.keywords().stream().map(String::strip)
                .filter(keyword -> !keyword.isEmpty() && keyword.length() <= 60)
                .limit(nationwide ? 4 : 3).forEach(keywords::add);
        if (!nationwide) {
            keywords.add(plan.region().strip());
        }
        if (keywords.isEmpty()) return List.of();

        Map<String, TourResDto> matches = new LinkedHashMap<>();
        boolean anySearchSucceeded = false;
        for (String keyword : keywords) {
            try {
                tourService.searchActivities(keyword).stream()
                        .filter(spot -> spot.contentId().matches("[0-9]{1,32}") && !spot.title().isBlank())
                        .limit(MAX_CANDIDATES)
                        .forEach(spot -> matches.putIfAbsent(spot.contentId(), spot));
                anySearchSucceeded = true;
            } catch (IllegalStateException ignored) {
                // Other keywords can still provide usable sources.
            }
            if (matches.size() >= MAX_CANDIDATES) break;
        }
        if (!anySearchSucceeded) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "관광지 검색에 실패했습니다.");
        }

        var shortlist = matches.values().stream().limit(MAX_CANDIDATES).toList();
        List<GroundedSpot> spots = new ArrayList<>();
        int detailFailures = 0;
        for (TourResDto spot : shortlist) {
            TourDetailResDto detail;
            try {
                detail = tourService.getDetail(spot.contentId());
            } catch (IllegalStateException ignored) {
                detailFailures++;
                continue;
            }
            String overview = HtmlUtils.htmlUnescape(detail.overview())
                    .replaceAll("<[^>]*>", " ").replaceAll("(?U)\\s+", " ").strip();
            if (!overview.isBlank()) {
                int end = overview.offsetByCodePoints(0, Math.min(overview.codePointCount(0, overview.length()), 1600));
                spots.add(new GroundedSpot(spot, new Candidate(spot.contentId(), spot.title(), spot.address(),
                        overview.substring(0, end))));
            }
        }
        if (!shortlist.isEmpty() && detailFailures == shortlist.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "관광지 소개를 불러오지 못했습니다.");
        }
        return spots;
    }

    private Reply groundedReply(Answer answer, List<GroundedSpot> spots) {
        Map<String, GroundedSpot> byId = spots.stream()
                .collect(Collectors.toMap(spot -> spot.candidate().id(), Function.identity()));
        List<Place> places = new ArrayList<>();
        for (Recommendation recommendation : answer.recommendations()) {
            GroundedSpot grounded = byId.remove(recommendation.id());
            String evidence = recommendation.evidence().strip();
            if (grounded == null || evidence.isBlank() || !grounded.candidate().overview().contains(evidence)) continue;

            TourResDto spot = grounded.spot();
            if (places.stream().anyMatch(place -> sharesVenue(place, spot))) continue;

            String reason = recommendation.reason() == null || recommendation.reason().isBlank()
                    ? evidence : recommendation.reason().strip();
            places.add(new Place(spot.contentId(), spot.title(), spot.address(), spot.imageUrl(), reason, evidence));
            if (places.size() == 3) break;
        }
        if (places.isEmpty()) {
            return new Reply("관광지 소개에서 질문에 맞는 장소를 확인하기 어려웠어요. 원하는 지역이나 조건을 조금 더 알려주세요.", List.of());
        }
        String text = answer.reply() == null ? "" : answer.reply().strip();
        return new Reply(text, places);
    }

    private boolean sharesVenue(Place place, TourResDto spot) {
        if (!spot.address().isBlank() && spot.address().strip().equals(place.address().strip())) return true;

        String currentTitle = spot.title().replace(" ", "");
        String otherTitle = place.title().replace(" ", "");
        return (currentTitle.length() >= 5 && otherTitle.startsWith(currentTitle))
                || (otherTitle.length() >= 5 && currentTitle.startsWith(otherTitle));
    }

    private <T> T ask(String path, Object request, Class<T> responseType) {
        try {
            T result = aiClient.post().uri(path).body(request).retrieve().body(responseType);
            if (result == null) {
                throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "여행 답변이 비어 있습니다.");
            }
            return result;
        } catch (HttpServerErrorException.ServiceUnavailable e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "여행 도우미를 잠시 사용할 수 없습니다.");
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "여행 답변을 가져오지 못했습니다.");
        }
    }

    public record Question(
            @NotBlank @Size(max = 500) String message,
            @NotNull @Size(max = 8) List<@NotNull @Valid Turn> history
    ) {}

    public record Turn(@NotNull @Pattern(regexp = "user|assistant") String role, @NotBlank @Size(max = 1200) String text) {}
    public record Reply(String answer, List<Place> places) {}
    public record Place(String contentId, String title, String address, String imageUrl, String reason, String evidence) {}

    private record SearchPlan(String region, String intent, List<String> keywords, String clarification) {}
    private record Candidate(String id, String title, String address, String overview) {}
    private record GroundedSpot(TourResDto spot, Candidate candidate) {}
    private record AnswerRequest(Question question, SearchPlan plan, List<Candidate> candidates) {}
    private record Answer(String reply, List<Recommendation> recommendations) {}
    private record Recommendation(String id, String reason, String evidence) {}
}
