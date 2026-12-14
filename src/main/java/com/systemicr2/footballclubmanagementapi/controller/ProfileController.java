package com.systemicr2.footballclubmanagementapi.controller;


import com.systemicr2.footballclubmanagementapi.dto.CoachAchievementDTO;
import com.systemicr2.footballclubmanagementapi.dto.PasswordChangeRequestDTO;
import com.systemicr2.footballclubmanagementapi.dto.ProfileResponseDTO;
import com.systemicr2.footballclubmanagementapi.dto.ProfileUpdateRequestDTO;
import com.systemicr2.footballclubmanagementapi.model.CoachAchievement;
import com.systemicr2.footballclubmanagementapi.service.ProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping
    public ResponseEntity<ProfileResponseDTO> getMyProfile(Authentication authentication) {
       return ResponseEntity.ok(profileService.getProfile(authentication.getName()));
    }

    @PutMapping
    public ResponseEntity<ProfileResponseDTO> updateMyProfile(
            Authentication authentication,
            @RequestBody ProfileUpdateRequestDTO request) {
        return ResponseEntity.ok(profileService.updateProfile(authentication.getName(), request));
    }

    @PutMapping("/password")
    public ResponseEntity<String> changeMyPassword(
            Authentication authentication,
            @Valid @RequestBody PasswordChangeRequestDTO request) {
        profileService.changePassword(authentication.getName(), request);
        return ResponseEntity.ok("Contraseña actualizada correctamente");
    }

    @GetMapping("/achievements")
    public ResponseEntity<List<CoachAchievementDTO>> getMyAchievements(Authentication authentication) {
        return ResponseEntity.ok(profileService.getAchievements(authentication.getName()));
    }

    @PostMapping("/achievements")
    public ResponseEntity<CoachAchievementDTO> addAchievement(
            Authentication authentication,
            @Valid @RequestBody CoachAchievementDTO dto) {
        CoachAchievementDTO created = profileService.addAchievement(authentication.getName(), dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/achievements/{id}")
    public ResponseEntity<Void> deleteAchievement(
            Authentication authentication,
            @PathVariable Long id) {
        profileService.deleteAchievement(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
