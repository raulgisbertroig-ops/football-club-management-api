package com.systemicr2.footballclubmanagementapi.dto;

import  jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record TrainingRequestDTO(
        @NotNull(message = "La fecha y la hora son obligatorias.")
        LocalDate date,

        @NotNull(message = "La duración es un campo obligatorio")
        @Min(value = 1, message = "La duración algorítmica mínima es de 1 minuto")
        Integer durationMinutes,

        @NotBlank(message = "El objetivo del entrenamiento no puede ser una cadena vacía.")
        String objective,

        @NotNull(message = "El ID del equipo a vincular es obligatorio")
        Long teamId,

        String warmUp,
        String mainPart,
        String coolDown,
        String equipment,
        String coachingPoints
) {}


