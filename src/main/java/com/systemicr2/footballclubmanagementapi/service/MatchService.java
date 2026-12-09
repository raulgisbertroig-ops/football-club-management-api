package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.dto.MatchScoreDto;
import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.repository.MatchRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class MatchService {

    private final MatchRepository matchRepository;

    public Match updateMatchScore(Long matchId, MatchScoreDto scoreDto) {
        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Partido no encontrado con ID: " + matchId));

        match.setHomeGoals(scoreDto.getHomeGoals());
        match.setAwayGoals(scoreDto.getAwayGoals());

        Match updatedMatch = matchRepository.save(match);
        log.info("Match ID {} score updated to {}-{}", matchId, scoreDto.getHomeGoals(), scoreDto.getAwayGoals());
        return updatedMatch;
    }
}
