package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.dto.*;
import com.systemicr2.footballclubmanagementapi.model.AppUser;
import com.systemicr2.footballclubmanagementapi.model.CoachAchievement;
import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.repository.AppUserRepository;
import com.systemicr2.footballclubmanagementapi.repository.CoachAchievementRepository;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final AppUserRepository appUserRepository;
    private final TeamRepository teamRepository;
    private final CoachAchievementRepository achievementRepository;
    private final PasswordEncoder passwordEncoder;

    private AppUser getUserOrThrow(String username) {
        return appUserRepository.findByUsername(username)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado"));
    }

    @Transactional(readOnly = true)
    public ProfileResponseDTO getProfile(String username) {
        return toProfileDTO(getUserOrThrow(username));
    }

    @Transactional
    public ProfileResponseDTO updateProfile(String username, ProfileUpdateRequestDTO request) {
        AppUser user = getUserOrThrow(username);

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setBirthDate(request.getBirthDate());
        user.setEmail(request.getEmail());
        user.setCity(request.getCity());
        user.setLicenseLevel(request.getLicenseLevel());
        user.setPreferredFormation(request.getPreferredFormation());
        user.setBio(request.getBio());

        if (request.getPhotoUrl() != null) {
            user.setPhotoUrl(request.getPhotoUrl());
        }

        if (request.getTeamId() != null) {
            Team team = teamRepository.findById(request.getTeamId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Equipo no encontrado"));
            user.setTeam(team);
        } else {
            user.setTeam(null);
        }

        return toProfileDTO(appUserRepository.save(user));
    }

    @Transactional
    public void changePassword(String username, PasswordChangeRequestDTO request) {
        AppUser user = getUserOrThrow(username);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña actual no es correcta");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        appUserRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<CoachAchievementDTO> getAchievements(String username) {
        AppUser user = getUserOrThrow(username);
        return achievementRepository.findByUserIdOrderBySeasonDesc(user.getId())
                .stream()
                .map(this::toAchievementDTO)
                .toList();
    }

    @Transactional
    public CoachAchievementDTO addAchievement(String username, CoachAchievementDTO dto) {
        AppUser user = getUserOrThrow(username);

        CoachAchievement entity = CoachAchievement.builder()
                .season(dto.getSeason())
                .clubName(dto.getClubName())
                .category(dto.getCategory())
                .finalRanking(dto.getFinalRanking())
                .trophyWon(dto.getTrophyWon())
                .user(user)
                .build();

        return toAchievementDTO(achievementRepository.save(entity));
    }

    @Transactional
    public void deleteAchievement(String username, Long achievementId) {
        AppUser user = getUserOrThrow(username);
        CoachAchievement entity = achievementRepository.findByIdAndUserId(achievementId, user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Logro no encontrado"));
        achievementRepository.delete(entity);
    }

    private ProfileResponseDTO toProfileDTO(AppUser user) {
        return ProfileResponseDTO.builder()
                .username(user.getUsername())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .birthDate(user.getBirthDate())
                .email(user.getEmail())
                .city(user.getCity())
                .teamId(user.getTeam() != null ? user.getTeam().getId() : null)
                .licenseLevel(user.getLicenseLevel())
                .preferredFormation(user.getPreferredFormation())
                .bio(user.getBio())
                .photoUrl(user.getPhotoUrl())
                .build();
    }

    private CoachAchievementDTO toAchievementDTO(CoachAchievement entity) {
        return CoachAchievementDTO.builder()
                .id(entity.getId())
                .season(entity.getSeason())
                .clubName(entity.getClubName())
                .category(entity.getCategory())
                .finalRanking(entity.getFinalRanking())
                .trophyWon(entity.getTrophyWon())
                .build();
    }
}