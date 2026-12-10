package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.dto.MatchResponseDto;
import com.systemicr2.footballclubmanagementapi.dto.MatchScoreDto;
import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.service.MatchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;

    @PutMapping("/{id}/score")
    public ResponseEntity<MatchResponseDto> updateScore(
            @PathVariable Long id,
            @Valid
            @RequestBody MatchScoreDto scoreDto) {

        log.info("Updating score for match {}",id);
        Match updatedMatch = matchService.updateMatchScore(id, scoreDto);

        MatchResponseDto response = new MatchResponseDto();
        response.setId(updatedMatch.getId());
        response.setHomeGoals(updatedMatch.getHomeGoals());
        response.setAwayGoals(updatedMatch.getAwayGoals());

        return ResponseEntity.ok(response);
    }
}