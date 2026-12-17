package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.dto.AiObjectiveRequestDTO;
import com.systemicr2.footballclubmanagementapi.dto.AiTrainingTemplateDTO;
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
    public ResponseEntity<Map<String, String>> suggestObjective(
            @RequestBody(required = false) AiObjectiveRequestDTO request) {

        log.info("Generating AI training objective");
        String objective = geminiService.suggestTrainingObjective(request);

        return ResponseEntity.ok(Map.of("objective", objective));
    }

    @PostMapping("/generate-template")
    public ResponseEntity<AiTrainingTemplateDTO> generateTemplate(
            @RequestBody(required = false) AiObjectiveRequestDTO request) {

        log.info("Generating AI training template");
        AiTrainingTemplateDTO template = geminiService.generateTrainingTemplate(request);

        return ResponseEntity.ok(template);
    }
}