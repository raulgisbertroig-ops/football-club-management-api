package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.dto.AiObjectiveRequestDTO;
import com.systemicr2.footballclubmanagementapi.service.GeminiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final GeminiService geminiService;

    @PostMapping("/suggest-objective")
    public ResponseEntity<Object> suggestObjective(
            @RequestBody(required = false) AiObjectiveRequestDTO request) {

        Integer duration = (request != null) ? request.durationMinutes() : 90;
        String focus = (request != null) ? request.focus() : null;

        log.info("Generating AI training objective");
        String objective = geminiService.suggestTrainingObjective(duration, focus);

        return ResponseEntity.ok(Map.of("objective", objective));
    }
}