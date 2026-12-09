package com.systemicr2.footballclubmanagementapi.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
public class GeminiService {

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

    @Value("${GEMINI_API_KEY:}")
    private String apiKey;

    private final RestClient restClient = RestClient.create();

    public String suggestTrainingObjective(Integer durationMinutes, String focus) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured in the server environment.");
        }

        int duration = (durationMinutes != null && durationMinutes > 0) ? durationMinutes : 90;
        String tacticalFocus = (focus != null && !focus.isBlank()) ? focus : "táctica general y posesión";
        Map<String, Object> requestBody = buildRequestBody(duration, tacticalFocus);

        log.info("Requesting tactical training objective from Gemini API (duration={}m, focus='{}')", duration, tacticalFocus);

        try {
            GeminiResponse response = restClient.post()
                    .uri(GEMINI_URL)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBody)
                    .retrieve()
                    .body(GeminiResponse.class);

            return extractText(response);
        } catch (RestClientException ex) {
            log.error("HTTP error calling Gemini API", ex);
            throw new RuntimeException("Error de comunicación con el servicio de IA.");
        }
    }

    private Map<String, Object> buildRequestBody(int duration, String tacticalFocus) {
        String prompt = """
                Eres un entrenador con licencia UEFA Pro especializado en fútbol base y fútbol amateur. \
                Redacta UN único objetivo táctico de entrenamiento en español, claro, práctico y adaptado a esa realidad, \
                para una sesión de %d minutos enfocada en: %s. \
                Máximo 200 caracteres. Responde únicamente con el texto del objetivo, sin comillas ni listas.\
                """.formatted(duration, tacticalFocus);

        return Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )
        );
    }

    private String extractText(GeminiResponse response) {
        return Optional.ofNullable(response)
                .map(GeminiResponse::candidates)
                .filter(candidates -> !candidates.isEmpty())
                .map(List::getFirst)
                .map(Candidate::content)
                .map(Content::parts)
                .filter(parts -> !parts.isEmpty())
                .map(List::getFirst)
                .map(Part::text)
                .map(String::trim)
                .filter(text -> !text.isBlank())
                .orElseThrow(() -> new RuntimeException("Respuesta vacía o no válida de la IA."));
    }

    private record GeminiResponse(List<Candidate> candidates) {
    }

    private record Candidate(Content content) {
    }

    private record Content(List<Part> parts) {
    }

    private record Part(String text) {
    }
}