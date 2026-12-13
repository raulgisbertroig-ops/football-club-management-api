package com.systemicr2.footballclubmanagementapi.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.validator.constraints.NotBlank;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CoachAchievementDTO {
    private Long id;

    @NotBlank(message = "La temporada es obligatoria")
    private String season;

    @NotBlank(message = "El club o equipo es obligatorio")
    private String clubName;

    @NotBlank(message = "La categoria es obligatoria")
    private String category;

    private Integer finalRanking;
    private String trophyWon;
}

