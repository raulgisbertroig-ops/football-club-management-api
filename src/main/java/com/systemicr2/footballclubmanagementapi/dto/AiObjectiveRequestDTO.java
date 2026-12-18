package com.systemicr2.footballclubmanagementapi.dto;

public record AiObjectiveRequestDTO(
        Integer durationMinutes,
        String focus,
        String modality,
        String ageGroup,
        String competitiveLevel,
        Integer playersCount
) {}