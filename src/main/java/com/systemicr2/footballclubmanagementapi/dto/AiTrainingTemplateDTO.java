package com.systemicr2.footballclubmanagementapi.dto;

public record AiTrainingTemplateDTO(
        String focus,
        String modality,
        String ageGroup,
        String competitiveLevel,
        String playersCount
) {}
