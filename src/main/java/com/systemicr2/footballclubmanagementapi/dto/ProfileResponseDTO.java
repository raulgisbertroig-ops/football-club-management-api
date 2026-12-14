package com.systemicr2.footballclubmanagementapi.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class ProfileResponseDTO {
    private String username;
    private String firstName;
    private String lastName;
    private LocalDate birthDate;
    private String email;
    private String city;
    private Long teamId;
    private String licenseLevel;
    private String preferredFormation;
    private String bio;
    private String photoUrl;
}
