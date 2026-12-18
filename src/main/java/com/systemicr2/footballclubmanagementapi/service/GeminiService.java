package com.systemicr2.footballclubmanagementapi.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.systemicr2.footballclubmanagementapi.dto.AiObjectiveRequestDTO;
import com.systemicr2.footballclubmanagementapi.dto.AiTrainingTemplateDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiService {

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";

    @Value("${GEMINI_API_KEY:}")
    private String apiKey;

    private final ObjectMapper objectMapper;
    private final RestClient restClient = RestClient.create();

    public String suggestTrainingObjective(AiObjectiveRequestDTO request) {
        int duration = resolveDuration(request);
        String focus = resolveFocus(request);
        String contextBlock = buildContextBlock(request);

        String prompt = """
                Eres un entrenador de fútbol con licencia UEFA Pro.
                %s
                Redacta UN único objetivo táctico de entrenamiento en español, claro, práctico y 100%% adaptado al contexto anterior,
                para una sesión de %d minutos enfocada en: %s.
                Máximo 200 caracteres. Responde únicamente con el texto del objetivo, sin comillas ni listas.
                """.formatted(contextBlock, duration, focus);

        log.info("Requesting tactical training objective from Gemini API (duration={}m, focus='{}')", duration, focus);
        return callGemini(prompt, false);
    }

    public AiTrainingTemplateDTO generateTrainingTemplate(AiObjectiveRequestDTO request) {
        int duration = resolveDuration(request);
        String focus = resolveFocus(request);
        String contextBlock = buildContextBlock(request);

        String prompt = """
                Eres un entrenador de fútbol con licencia UEFA Pro.
                %s
                Diseña una plantilla completa, realista y aplicable en el campo para una sesión de entrenamiento en español
                de %d minutos enfocada en: %s.
                Ajusta las dimensiones del espacio, la complejidad táctica, el lenguaje y las repeticiones a la modalidad, edad, nivel y número de jugadores indicados.
                Devuelve EXCLUSIVAMENTE un objeto JSON válido con exactamente estas 6 claves de texto (String):
                {
                  "objective": "Objetivo táctico principal claro y concreto (máx. 180 caracteres)",
                  "warmUp": "Calentamiento / activación con duración aproximada y dinámica práctica",
                  "mainPart": "Parte principal con 2 ejercicios progresivos, espacios aproximados, distribución de jugadores y reglas de provocación",
                  "coolDown": "Vuelta a la calma, estiramientos y breve cierre/feedback grupal",
                  "equipment": "Material necesario separado por comas (balones, conos, petos, porterías...)",
                  "coachingPoints": "3 o 4 consignas técnicas/tácticas clave que el entrenador debe observar y corregir"
                }
                """.formatted(contextBlock, duration, focus);

        log.info("Requesting full training template from Gemini API (duration={}m, focus='{}')", duration, focus);
        String rawJson = callGemini(prompt, true);

        try {
            String cleanJson = rawJson.replace("```json", "").replace("```", "").trim();
            AiTrainingTemplateDTO template = objectMapper.readValue(cleanJson, AiTrainingTemplateDTO.class);

            if (template.objective() == null || template.objective().isBlank()) {
                log.error("Gemini JSON did not match AiTrainingTemplateDTO fields. Raw JSON: {}", cleanJson);
                throw new RuntimeException("La IA devolvió una plantilla incompleta. Inténtalo de nuevo.");
            }
            return template;
        } catch (Exception ex) {
            log.error("Failed to parse AI training template JSON: {}", rawJson, ex);
            throw new RuntimeException("No se pudo interpretar la plantilla generada por la IA.");
        }
    }

    private String buildContextBlock(AiObjectiveRequestDTO request) {
        String modality = resolveModality(request);
        String ageGroup = resolveAgeGroup(request);
        String level = resolveCompetitiveLevel(request);
        String playersInfo = resolvePlayersInfo(request);
        String levelGuidelines = buildLevelGuidelines(level);

        return """
                Contexto exacto del equipo:
                - Modalidad: %s
                - Categoría / Edad: %s
                - Nivel competitivo: %s
                - Jugadores disponibles: %s
                - Directrices metodológicas: %s
                """.formatted(modality, ageGroup, level, playersInfo, levelGuidelines);
    }

    private String buildLevelGuidelines(String level) {
        return switch (level.toUpperCase()) {
            case "INCLUSIVE" ->
                    "Fútbol base inclusivo/formativo. Prioriza la diversión, participación continua de todos sin filas largas, juegos modificados sencillos, refuerzo positivo y consignas muy simples.";
            case "FEDERATED" ->
                    "Fútbol base federado. Combina formación técnico-táctica progresiva con toma de decisiones en espacios reducidos acordes a la edad y correcciones claras.";
            case "ELITE" ->
                    "Fútbol base competitivo/élite. Alta intensidad cognitiva, tareas con oposición real, superioridades/inferioridades numéricas y consignas exigentes de perfilación, ritmo y ocupación espacial.";
            case "SEMI_PRO" ->
                    "Fútbol 11 semiprofesional. Estructura táctica avanzada, matices posicionales, transiciones ataque-defensa y reglas de provocación realistas para un cuerpo técnico reducido (sin asumir recursos de club profesional de élite).";
            default ->
                    "Fútbol 11 amateur. Sesión práctica para equipos que entrenan 2-3 días por semana; ejercicios fáciles de montar con material básico, claros de explicar y enfocados en problemas reales de partido.";
        };
    }

    private String callGemini(String prompt, boolean jsonMode) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("GEMINI_API_KEY is not configured in the server environment.");
        }

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("contents", List.of(
                Map.of("parts", List.of(Map.of("text", prompt)))
        ));

        if (jsonMode) {
            Map<String, Object> templateSchema = Map.of(
                    "type", "OBJECT",
                    "properties", Map.of(
                            "objective", Map.of("type", "STRING"),
                            "warmUp", Map.of("type", "STRING"),
                            "mainPart", Map.of("type", "STRING"),
                            "coolDown", Map.of("type", "STRING"),
                            "equipment", Map.of("type", "STRING"),
                            "coachingPoints", Map.of("type", "STRING")
                    ),
                    "required", List.of(
                            "objective", "warmUp", "mainPart",
                            "coolDown", "equipment", "coachingPoints"
                    )
            );

            requestBody.put("generationConfig", Map.of(
                    "responseMimeType", "application/json",
                    "responseSchema", templateSchema
            ));
        }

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

    private int resolveDuration(AiObjectiveRequestDTO request) {
        return (request != null && request.durationMinutes() != null && request.durationMinutes() > 0)
                ? request.durationMinutes()
                : 90;
    }

    private String resolveFocus(AiObjectiveRequestDTO request) {
        return (request != null && request.focus() != null && !request.focus().isBlank())
                ? request.focus().trim()
                : "táctica general y posesión";
    }

    private String resolveModality(AiObjectiveRequestDTO request) {
        return (request != null && request.modality() != null && !request.modality().isBlank())
                ? request.modality().trim()
                : "F11";
    }

    private String resolveAgeGroup(AiObjectiveRequestDTO request) {
        return (request != null && request.ageGroup() != null && !request.ageGroup().isBlank())
                ? request.ageGroup().trim()
                : "Senior (+18)";
    }

    private String resolveCompetitiveLevel(AiObjectiveRequestDTO request) {
        return (request != null && request.competitiveLevel() != null && !request.competitiveLevel().isBlank())
                ? request.competitiveLevel().trim()
                : "AMATEUR";
    }

    private String resolvePlayersInfo(AiObjectiveRequestDTO request) {
        return (request != null && request.playersCount() != null && request.playersCount() > 0)
                ? request.playersCount() + " jugadores"
                : "grupo estándar según modalidad";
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