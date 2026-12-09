package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.dto.LeagueStandingDTO;
import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.repository.MatchRepository;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class StandingsService {

    private final TeamRepository teamRepository;
    private final MatchRepository matchRepository;

    @Transactional(readOnly = true)
    public List<LeagueStandingDTO> calculateLeagueStandings() {
        log.info("Iniciando el cálculo de la clasificación de la liga...");

        Map<Long, LeagueStandingDTO> standingsMap = new LinkedHashMap<>();
        for (Team team : teamRepository.findAll()) {
            standingsMap.put(team.getId(), LeagueStandingDTO.builder()
                    .teamId(team.getId())
                    .teamName(team.getName())
                    .matchesPlayed(0)
                    .won(0)
                    .drawn(0)
                    .lost(0)
                    .goalsFor(0)
                    .goalsAgainst(0)
                    .goalDifference(0)
                    .points(0)
                    .build());
        }

        for (Match match : matchRepository.findAll()) {
            if (match.getHomeGoals() != null && match.getAwayGoals() != null) {
                LeagueStandingDTO homeStanding = standingsMap.get(match.getHomeTeam().getId());
                LeagueStandingDTO awayStanding = standingsMap.get(match.getAwayTeam().getId());

                if (homeStanding != null) {
                    processMatchResult(homeStanding, match.getHomeGoals(), match.getAwayGoals());
                }
                if (awayStanding != null) {
                    processMatchResult(awayStanding, match.getAwayGoals(), match.getHomeGoals());
                }
            }
        }

        List<LeagueStandingDTO> standings = new ArrayList<>(standingsMap.values());
        standings.forEach(dto -> dto.setGoalDifference(dto.getGoalDifference() + dto.getGoalsAgainst()));
        standings.sort(Comparator.comparingInt(LeagueStandingDTO::getPoints)
                        .thenComparingInt(LeagueStandingDTO::getGoalsAgainst)
                                .reversed());

        log.info("Clasificación calculada con éxito para {} equipos.", standings.size());
        return standings;
    }

    private void processMatchResult(LeagueStandingDTO dto, int goalsFor, int goalsAgainst) {
        dto.setMatchesPlayed(dto.getMatchesPlayed() + 1);
        dto.setGoalsFor(dto.getGoalsFor() + goalsFor);
        dto.setGoalsAgainst(dto.getGoalsAgainst() + goalsAgainst);

        if (goalsFor > goalsAgainst) {
            dto.setWon(dto.getWon() + 1);
            dto.setPoints(dto.getPoints() + 3);
        } else if (goalsFor == goalsAgainst) {
            dto.setDrawn(dto.getDrawn() + 1);
            dto.setPoints(dto.getPoints() + 1);
        } else {
            dto.setLost(dto.getLost() + 1);
        }
    }
}