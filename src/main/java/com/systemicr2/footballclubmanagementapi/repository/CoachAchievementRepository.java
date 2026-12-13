package com.systemicr2.footballclubmanagementapi.repository;

import com.systemicr2.footballclubmanagementapi.model.CoachAchievement;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CoachAchievementRepository extends JpaRepository<CoachAchievement, Long> {

    List<CoachAchievement> findByUserIdOrderBySeasonDesc(Long userId);

    Optional<CoachAchievement> findByIdAndUserId(Long id, Long userId);
}