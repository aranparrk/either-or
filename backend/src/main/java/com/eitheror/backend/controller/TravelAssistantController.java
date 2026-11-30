package com.eitheror.backend.controller;

import com.eitheror.backend.service.TravelAssistantService;
import com.eitheror.backend.service.TravelAssistantService.Question;
import com.eitheror.backend.service.TravelAssistantService.Reply;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class TravelAssistantController {
    private final TravelAssistantService travelAssistantService;

    @PostMapping("/api/travel-assistant/chat")
    public Reply chat(@Valid @RequestBody Question question) {
        return travelAssistantService.chat(question);
    }
}
