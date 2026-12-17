package com.systemicr2.footballclubmanagementapi.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TrainingResponseDTO(
        Long id,
        LocalDate date,
        Integer durationMinutes,
        String objective,
        String teamName,
        String warmUp,
        String mainPart,
        String coolDown,
        String equipment,
        String coachingPoints
) {}