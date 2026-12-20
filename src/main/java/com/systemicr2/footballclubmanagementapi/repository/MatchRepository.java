package com.systemicr2.footballclubmanagementapi.repository;

import com.systemicr2.footballclubmanagementapi.model.Match;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface MatchRepository extends JpaRepository<Match, Long> {

    Optional<Match> findByHomeTeamIdAndAwayTeamIdAndCategoryRuleId(
            Long homeTeamId, Long awayTeamId, Long categoryRuleId);
}

