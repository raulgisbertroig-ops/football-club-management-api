package com.systemicr2.footballclubmanagementapi.dto;

public record AiTrainingTemplateDTO(
        String objective,
        String warmUp,
        String mainPart,
        String coolDown,
        String equipment,
        String coachingPoints
) {}
