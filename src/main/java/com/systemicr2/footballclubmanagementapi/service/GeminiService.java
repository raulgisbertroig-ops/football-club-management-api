package com.systemicr2.footballclubmanagementapi.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class GeminiService {

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

    @Value("${GEMINI_API_KEY:}")
    private String apiKey;

    private final RestClient restClient = RestClient.create();

    @SuppressWarnings({"unchecked", "rawtypes"})
    public String suggestTrainingObjective(Integer durationMinutes, String focus) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured in the server environment.");
        }

        int duration = (durationMinutes != null && durationMinutes > 0) ? durationMinutes : 90;
        String tacticalFocus = (focus != null && !focus.isBlank()) ? focus : "táctica general y posesión";

        String prompt = String.format(
                "Eres un entrenador con licencia UEFA Pro especializado en fútbol base y fútbol amateur. " +
                        "Redacta UN único objetivo táctico de entrenamiento en español, claro, práctico y adaptado a esa realidad, " +
                        "para una sesión de %d minutos enfocada en: %s. " +
                        "Máximo 200 caracteres. Responde únicamente con el texto del objetivo, sin comillas ni listas.",
                duration, tacticalFocus
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );

        log.info("Requesting tactical training objective from Gemini API (duration={}m, focus='{}')", duration, tacticalFocus);

        Map<String, Object> response = restClient.post()
                .uri(GEMINI_URL)
                .header("x-goog-api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(Map.class);

        try {
            if (response == null) {
                throw new RuntimeException("Respuesta vacía de la IA.");
            }
            List candidates = (List) response.get("candidates");
            Map firstCandidate = (Map) candidates.getFirst();
            Map content = (Map) firstCandidate.get("content");
            List parts = (List) content.get("parts");
            Map firstPart = (Map) parts.getFirst();
            return firstPart.get("text").toString().trim();
        } catch (Exception e) {
            log.error("Failed to parse Gemini API response", e);
            throw new RuntimeException("No se pudo interpretar la respuesta de la IA.");
        }
    }
}