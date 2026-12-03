import { useState, useEffect } from "react";
import AxiosApi from "../api/AxiosApi";
import styled from "styled-components";
import { Link, useSearchParams } from "react-router-dom";
import travelAssistantRobot from "../assets/travel-assistant-robot.png";
import TravelCover from "../components/common/TravelCover.jsx";
import PollItem from "../components/poll/PollItem";

// 페이지 전체 영역
const PageContainer = styled.div`
  width: 100%;
  max-width: 1500px;
  margin: 0 auto;
  padding: 32px clamp(24px, 3vw, 44px) 80px;
  box-sizing: border-box;
  text-align: left;

  @media (width > 1000px) and (max-height: 820px) {
    padding-top: 22px;
  }

  @media (max-width: 768px) {
    padding: 32px 16px 48px;
  }
`;

const PageGrid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 2.3fr) minmax(270px, 1fr);
  grid-template-areas:
    "cover sidebar"
    "polls sidebar";
  grid-template-rows: auto 1fr;
  align-items: start;
  gap: 20px 24px;

  @media (max-width: 1000px) {
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas: "cover" "polls" "ranking" "destinations" "assistant";
  }
`;

const CoverArea = styled.div`
  grid-area: cover;
`;

const PollArea = styled.section`
  grid-area: polls;
  min-width: 0;
`;

const Sidebar = styled.aside`
  grid-area: sidebar;
  display: grid;
  min-width: 0;
  gap: 20px;

  @media (width > 1000px) and (max-height: 820px) {
    gap: 16px;
  }

  @media (max-width: 1000px) {
    display: contents;
  }
`;

const DestinationsPanel = styled.section`
  @media (max-width: 1000px) {
    grid-area: destinations;
  }
`;

const TravelAssistantBanner = styled(Link)`
  display: grid;
  grid-template-columns: minmax(0, 1fr) clamp(88px, 9vw, 126px);
  align-items: center;
  gap: 10px;
  min-height: 116px;
  padding: 12px 14px 12px 18px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--assistant-banner-bg);
  color: var(--accent-color);
  text-decoration: none;

  &:hover {
    border-color: var(--control-border);
    background: var(--assistant-banner-hover-bg);
  }

  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 3px;
  }

  @media (max-width: 1000px) {
    grid-area: assistant;
  }
`;

const TravelAssistantBannerTitle = styled.strong`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 19px;
  line-height: 1.25;
  letter-spacing: -0.04em;
  word-break: keep-all;
`;

const TravelAssistantBannerDescription = styled.span`
  display: block;
  margin-top: 6px;
  color: var(--muted-text-color);
  font-size: 14px;
  line-height: 1.45;
  word-break: keep-all;
`;

const TravelAssistantExample = styled.span`
  position: relative;
  display: inline-block;
  margin-top: 10px;
  padding: 6px 10px;
  border: 1px solid var(--control-border);
  border-radius: 10px;
  background: var(--card-bg);
  color: var(--text-color);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.4;
  word-break: keep-all;

  &::after {
    position: absolute;
    top: 50%;
    right: -4px;
    width: 7px;
    height: 7px;
    border-top: 1px solid var(--control-border);
    border-right: 1px solid var(--control-border);
    background: var(--card-bg);
    transform: translateY(-50%) rotate(45deg);
    content: "";
  }
`;

const TravelAssistantRobot = styled.img`
  display: block;
  width: 100%;
  height: auto;
`;

const RankingPanel = styled.section`
  min-width: 0;

  @media (max-width: 1000px) {
    grid-area: ranking;
  }
`;

const PanelTitle = styled.h2`
  margin: 0;
  color: var(--text-color);
  font-size: 20px;
  line-height: 1.3;
`;

const DestinationSlides = styled.div`
  display: grid;
`;

const DestinationLink = styled(Link)`
  grid-area: 1 / 1;
  position: relative;
  display: flex;
  align-items: flex-end;
  min-width: 0;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border-radius: 16px;
  isolation: isolate;
  background: var(--accent-bg);
  color: #fff;
  text-decoration: none;
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  pointer-events: ${({ $active }) => ($active ? "auto" : "none")};
  transition: opacity 650ms ease-in-out;

  @media (width > 1000px) and (max-height: 820px) {
    aspect-ratio: 2 / 1;
  }

  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 3px;
    z-index: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const DestinationImage = styled.img`
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const DestinationCaption = styled.div`
  width: 100%;
  padding: 34px clamp(14px, 2vw, 22px) 16px;
  background: linear-gradient(transparent, rgb(9 25 22 / 88%));
`;

const DestinationHeading = styled.h2`
  margin: 0 0 4px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
`;

const DestinationName = styled.strong`
  display: block;
  color: #fff;
  font-size: clamp(18px, 2.2vw, 26px);
  line-height: 1.2;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

const PanelMessage = styled.p`
  margin: 10px 0 0;
  color: var(--muted-text-color);
  font-size: 14px;
  line-height: 1.5;
`;

const EmptyState = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 72px;
  margin-top: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background: var(--card-bg);
  box-sizing: border-box;
`;

const EmptyStateIcon = styled.span`
  display: grid;
  flex: 0 0 36px;
  width: 36px;
  height: 36px;
  place-items: center;
  border-radius: 50%;
  background: var(--accent-soft-bg);
  color: var(--accent-color);
  font-size: 18px;
`;

const EmptyStateText = styled.p`
  margin: 0;
  color: var(--muted-text-color);
  font-size: 13px;
  line-height: 1.55;
`;

const RANK_MEDALS = ["🥇", "🥈", "🥉"];

const RankingList = styled.ol`
  margin: 12px 0 0;
  padding: 0;
  border-top: 1px solid var(--border-color);
  list-style: none;
`;

const RankingItem = styled.li`
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  align-items: baseline;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);

  @media (width > 1000px) and (max-height: 820px) {
    padding-block: 8px;
  }
`;

const RankMarker = styled.span`
  color: var(--muted-text-color);
  font-size: 16px;
  font-weight: 700;
  text-align: center;
`;

const RankingLink = styled(Link)`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  color: var(--text-color);
  font-size: 16px;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid var(--focus-color);
    outline-offset: 3px;
  }
`;

const RankingTitle = styled.span`
  min-width: 0;
  line-height: 1.4;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

const RankingVoteCount = styled.span`
  flex-shrink: 0;
  color: var(--muted-text-color);
  font-size: 14px;
  white-space: nowrap;
`;

const SearchMessage = styled.p`
  margin: 24px 0;
  color: var(--muted-text-color);
  text-align: center;
`;

const CreatePollLink = styled(Link)`
  align-self: flex-start;
  margin-top: 20px;
  padding: 11px 17px;
  border-radius: 9px;
  background: #f4ebd6;
  color: #173c35;
  text-decoration: none;
  font-size: 14px;
  font-weight: 700;

  &:hover {
    background: #fff8e7;
  }
`;

// 투표 카드 목록
const PollGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

// 필터 및 정렬 영역
const FilterBar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin: 0 0 16px;
  flex-wrap: wrap;
`;

// 필터 버튼 그룹
const FilterGroup = styled.div`
  display: flex;
  gap: 8px;
`;

// 필터 버튼
const FilterButton = styled.button`
  padding: 10px 16px;
  border: 1px solid var(--control-border);
  border-radius: 8px;
  background-color: var(--card-bg);
  color: var(--text-color);
  font-size: 13px;
  cursor: pointer;

  &:hover {
    background-color: var(--card-hover-bg);
  }

  &[aria-pressed="true"] {
    border-color: var(--accent-color);
    background-color: var(--accent-bg);
    color: #fff;
  }
`;

// 정렬 선택
const SortControl = styled.div`
  position: relative;
  display: inline-flex;
  color: var(--text-color);

  &::after {
    content: "";
    position: absolute;
    top: 50%;
    right: 14px;
    width: 6px;
    height: 6px;
    border-right: 1.5px solid currentColor;
    border-bottom: 1.5px solid currentColor;
    transform: translateY(-70%) rotate(45deg);
    pointer-events: none;
  }
`;

const SortSelect = styled.select`
  appearance: none;
  padding: 10px 34px 10px 12px;
  border: 1px solid var(--control-border);
  border-radius: 8px;
  background-color: var(--card-bg);
  color: var(--text-color);
  font-size: 13px;
  cursor: pointer;
`;

// 상단 필터 버튼
const SearchFilterButton = styled(FilterButton)`
  padding: 8px 25px;
  border-radius: 8px 8px 0 0;
`;

// 검색 결과 영역
const SearchResultArea = styled.div`
  margin-bottom: 16px;
  border-bottom: 2px solid var(--accent-bg);
`;

// 검색 결과 개수
const SearchResultCnt = styled.p`
  margin: 0 0 10px;
  color: var(--text-color);
  font-size: 16px;
  font-weight: 700;
`;

// 검색 필터 영역
const SearchFilterBar = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const seoulDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });

function pollRegistrationDate(regDate) {
  if (!regDate) return null;
  // Java LocalDateTime 응답은 한국 시간 기준이며 시간대 표기가 없다.
  if (!/(?:Z|[+-]\d{2}:\d{2})$/i.test(regDate)) return regDate.slice(0, 10);

  const date = new Date(regDate);
  return Number.isNaN(date.getTime()) ? null : seoulDate.format(date);
}

function isPollClosed(poll) {
  return poll.closedResult === undefined
    ? new Date(poll.deadline) <= new Date()
    : poll.closedResult !== null;
}

const PollList = () => {
  const [polls, setPolls] = useState([]);
  // 로그인한 사용자의 즐겨찾기 투표 ID 목록
  const [favoriteIds, setFavoriteIds] = useState(() => new Set());
  const [favoriteLoadingIds, setFavoriteLoadingIds] = useState(() => new Set());
  const [isLoggedIn] = useState(
    () => localStorage.getItem("isLogin")?.toUpperCase() === "TRUE"
  );
  const [today, setToday] = useState(() => seoulDate.format(new Date()));
  const [ranking, setRanking] = useState(null);
  const [rankingError, setRankingError] = useState(false);
  const [destinations, setDestinations] = useState(null);
  const [destinationsError, setDestinationsError] = useState(false);
  const [slide, setSlide] = useState(0);
  const [isDestinationHovered, setIsDestinationHovered] = useState(false);
  const [isDestinationFocused, setIsDestinationFocused] = useState(false);
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("latest");
  const [searchFilter, setSearchFilter] = useState("ALL");
  const [searchCnt, setSearchCnt] = useState(null);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const nextMidnight =
      Date.parse(`${today}T00:00:00+09:00`) + 24 * 60 * 60 * 1000;
    const timer = window.setTimeout(() => {
      setToday(seoulDate.format(new Date()));
    }, Math.max(0, nextMidnight - Date.now()));

    return () => window.clearTimeout(timer);
  }, [today]);

  // 투표 제목+내용+선택지 검색
  const keyword = (searchParams.get("q") ?? "").trim().toLowerCase();
  useEffect(() => {
    // 검색 결과를 가져오는 중 화면이 이동했는지 확인
    let isMounted = true;

    const getPolls = async () => {
      try {
        let response;

        if (keyword) {
          response = await AxiosApi.pollSearch(keyword, searchFilter);

          if (isMounted) {
            // 검색 결과 목록
            setPolls(response.data.polls ?? []);
            // 검색 결과 개수
            setSearchCnt({
              totalCnt: response.data.totalCnt,
              titleCnt: response.data.titleCnt,
              contentCnt: response.data.contentCnt,
              pollOptionCnt: response.data.pollOptionCnt,
            });
          }
        } else {
          // 검색어가 없으면 전체 목록 조회
          response = await AxiosApi.pollList();

          if (isMounted) {
            setPolls(response.data);
            setSearchCnt(null);
          }
        }
      } catch (error) {
        if (isMounted) {
          console.error("투표 목록 조회 실패:", error);
        }
      }
    };
    getPolls();

    return () => {
      isMounted = false;
    };
  }, [keyword, searchFilter]);

  // 재검색시 필터 및 정렬 초기화
  useEffect(() => {
    const resetFilter = () => {
      setSearchFilter("ALL");
      setFilter("all");
      setSort("latest");
    };
    window.addEventListener("resetPollFilter", resetFilter);

    return () => {
      window.removeEventListener("resetPollFilter", resetFilter);
    };
  }, []);

  // 로그인한 사용자의 기존 즐겨찾기 상태를 서버에서 불러옵니다.
  useEffect(() => {
    if (!isLoggedIn) return;

    AxiosApi.myFavoriteList()
      .then((response) => {
        const ids = (response.data ?? []).map((favorite) =>
          Number(favorite.pollId)
        );
        setFavoriteIds(new Set(ids));
      })
      .catch((error) => {
        console.error("즐겨찾기 목록 조회 실패:", error);
      });
  }, [isLoggedIn]);

  // 별 버튼 클릭 시 서버에 저장/해제하고 화면 상태를 갱신합니다.
  const handleToggleFavorite = async (pollId) => {
    if (!isLoggedIn) {
      alert("즐겨찾기는 로그인 후 이용할 수 있습니다.");
      return;
    }

    if (favoriteLoadingIds.has(pollId)) return;

    setFavoriteLoadingIds((prev) => new Set(prev).add(pollId));
    const wasFavorite = favoriteIds.has(Number(pollId));

    try {
      if (wasFavorite) {
        await AxiosApi.favoriteRemove(pollId);
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          next.delete(Number(pollId));
          return next;
        });
      } else {
        await AxiosApi.favoriteAdd(pollId);
        setFavoriteIds((prev) => new Set(prev).add(Number(pollId)));
      }
    } catch (error) {
      console.error("즐겨찾기 변경 실패:", error);
      alert(
        error.response?.status === 401
          ? "로그인이 필요한 기능입니다. 다시 로그인해 주세요."
          : "즐겨찾기 변경에 실패했습니다. 잠시 후 다시 시도해 주세요."
      );
    } finally {
      setFavoriteLoadingIds((prev) => {
        const next = new Set(prev);
        next.delete(pollId);
        return next;
      });
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    AxiosApi.weeklyRanking(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) setRanking(response.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setRankingError(true);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    AxiosApi.weeklyDestinations(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) setDestinations(response.data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setDestinationsError(true);
      });

    return () => controller.abort();
  }, []);

  const destinationCount = destinations?.length ?? 0;
  useEffect(() => {
    if (destinationCount < 2 || isDestinationHovered || isDestinationFocused)
      return;

    const timer = window.setInterval(() => {
      setSlide((current) => (current + 1) % destinationCount);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [destinationCount, isDestinationHovered, isDestinationFocused]);

  const filteredPolls = polls
    .filter((poll) => {
      const isClosed = isPollClosed(poll);

      if (filter === "ongoing") {
        return !isClosed;
      }

      if (filter === "closed") {
        return isClosed;
      }

      return true;
    })
    .sort((a, b) => {
      if (sort === "popular") {
        return b.totalVotes - a.totalVotes;
      }

      return new Date(b.regDate) - new Date(a.regDate);
    });

  return (
    <PageContainer>
      <PageGrid>
        {/* 검색시에는 투표 만들기 생략 */}
        {!keyword && (
          <CoverArea>
            <TravelCover
              wide
              title="다음 여행지는 어디로 갈까요?"
              description="두 여행지를 비교하고, 가고 싶은 곳에 한 표를 남겨보세요."
            >
              <CreatePollLink to="/votes/new">
                여행지 투표 만들기
              </CreatePollLink>
            </TravelCover>
          </CoverArea>
        )}

        <Sidebar aria-label="투표 도구">
          <RankingPanel aria-labelledby="weekly-ranking-title">
            <PanelTitle id="weekly-ranking-title">주간랭킹</PanelTitle>
            {rankingError ? (
              <PanelMessage role="status">
                주간랭킹을 불러오지 못했어요.
              </PanelMessage>
            ) : ranking === null ? (
              <PanelMessage role="status">
                주간랭킹을 불러오는 중이에요.
              </PanelMessage>
            ) : ranking.length === 0 ? (
              <EmptyState role="status">
                <EmptyStateIcon aria-hidden="true">🏆</EmptyStateIcon>
                <EmptyStateText>
                  이번 주 투표가 모이면 인기 투표를 보여드릴게요.
                </EmptyStateText>
              </EmptyState>
            ) : (
              <RankingList role="list">
                {ranking.map(({ pollId, title, voteCount }, index) => (
                  <RankingItem key={pollId}>
                    <RankMarker role="img" aria-label={`${index + 1}위`}>
                      {RANK_MEDALS[index] ?? index + 1}
                    </RankMarker>
                    <RankingLink to={`/votes/${pollId}`}>
                      <RankingTitle title={title}>{title}</RankingTitle>
                      <RankingVoteCount>
                        {voteCount.toLocaleString("ko-KR")}표
                      </RankingVoteCount>
                    </RankingLink>
                  </RankingItem>
                ))}
              </RankingList>
            )}
          </RankingPanel>

          <DestinationsPanel aria-labelledby="destinations-title">
            {destinationCount > 0 ? (
              <DestinationSlides
                onMouseEnter={() => setIsDestinationHovered(true)}
                onMouseLeave={() => setIsDestinationHovered(false)}
                onFocus={() => setIsDestinationFocused(true)}
                onBlur={() => setIsDestinationFocused(false)}
              >
                {destinations.map((destination, index) => (
                  <DestinationLink
                    key={destination.contentId}
                    to={`/votes/${destination.pollId}`}
                    $active={index === slide}
                    aria-hidden={index !== slide}
                    tabIndex={index === slide ? undefined : -1}
                  >
                    {destination.imageUrl && (
                      <DestinationImage src={destination.imageUrl} alt="" />
                    )}
                    <DestinationCaption>
                      <DestinationHeading
                        id={index === slide ? "destinations-title" : undefined}
                      >
                        이번 주 인기 여행지
                      </DestinationHeading>
                      <DestinationName title={destination.name}>
                        {destination.name}
                      </DestinationName>
                    </DestinationCaption>
                  </DestinationLink>
                ))}
              </DestinationSlides>
            ) : (
              <>
                <PanelTitle id="destinations-title">
                  이번 주 인기 여행지
                </PanelTitle>
                {destinationsError ? (
                  <PanelMessage role="status">
                    여행지를 불러오지 못했어요.
                  </PanelMessage>
                ) : destinations === null ? (
                  <PanelMessage role="status">
                    여행지를 불러오는 중이에요.
                  </PanelMessage>
                ) : (
                  <EmptyState role="status">
                    <EmptyStateIcon aria-hidden="true">📍</EmptyStateIcon>
                    <EmptyStateText>
                      여행지 투표가 쌓이면 가장 많이 선택된 곳을 소개할게요.
                    </EmptyStateText>
                  </EmptyState>
                )}
              </>
            )}
          </DestinationsPanel>
          <TravelAssistantBanner to="/travel-assistant">
            <span>
              <TravelAssistantBannerTitle>
                여행 도우미 <span aria-hidden="true">→</span>
              </TravelAssistantBannerTitle>
              <TravelAssistantBannerDescription>
                떠나기 전 도우미에게 물어보세요
              </TravelAssistantBannerDescription>
              <TravelAssistantExample>
                해운대에 걸을 만한 곳 있어?
              </TravelAssistantExample>
            </span>
            <TravelAssistantRobot
              src={travelAssistantRobot}
              alt=""
              width="384"
              height="351"
            />
          </TravelAssistantBanner>
        </Sidebar>

        <PollArea aria-label="투표 목록">
          {/* 검색했을 때만 검색 결과 개수와 검색 필터 표시 */}
          {keyword && searchCnt && (
            <SearchResultArea>
              <SearchResultCnt>
                총 {searchCnt.totalCnt}개의 검색 결과
              </SearchResultCnt>
              <SearchFilterBar>
                <SearchFilterButton
                  aria-pressed={searchFilter === "ALL"}
                  onClick={() => setSearchFilter("ALL")}
                >
                  전체 {searchCnt.totalCnt}
                </SearchFilterButton>

                <SearchFilterButton
                  aria-pressed={searchFilter === "TITLE"}
                  onClick={() => setSearchFilter("TITLE")}
                >
                  제목 {searchCnt.titleCnt}
                </SearchFilterButton>

                <SearchFilterButton
                  aria-pressed={searchFilter === "CONTENT"}
                  onClick={() => setSearchFilter("CONTENT")}
                >
                  내용 {searchCnt.contentCnt}
                </SearchFilterButton>

                <SearchFilterButton
                  aria-pressed={searchFilter === "DESTINATION"}
                  onClick={() => setSearchFilter("DESTINATION")}
                >
                  여행지 {searchCnt.pollOptionCnt}
                </SearchFilterButton>
              </SearchFilterBar>
            </SearchResultArea>
          )}
          <FilterBar>
            <FilterGroup>
              <FilterButton
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                전체
              </FilterButton>

              <FilterButton
                aria-pressed={filter === "ongoing"}
                onClick={() => setFilter("ongoing")}
              >
                진행 중
              </FilterButton>

              <FilterButton
                aria-pressed={filter === "closed"}
                onClick={() => setFilter("closed")}
              >
                마감
              </FilterButton>
            </FilterGroup>

            <SortControl>
              <SortSelect
                aria-label="투표 정렬"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="latest">최신순</option>
                <option value="popular">인기순</option>
              </SortSelect>
            </SortControl>
          </FilterBar>

          <PollGrid>
            {filteredPolls.map((poll) => (
              <PollItem
                key={poll.pollId}
                poll={poll}
                isClosed={isPollClosed(poll)}
                isNew={pollRegistrationDate(poll.regDate) === today}
                isFavorite={favoriteIds.has(Number(poll.pollId))}
                onToggleFavorite={handleToggleFavorite}
                favoriteLoading={favoriteLoadingIds.has(poll.pollId)}
                isLoggedIn={isLoggedIn}
              />
            ))}
          </PollGrid>
          {keyword && filteredPolls.length === 0 && (
            <SearchMessage role="status">검색 결과가 없습니다.</SearchMessage>
          )}
        </PollArea>
      </PageGrid>
    </PageContainer>
  );
};

export default PollList;
