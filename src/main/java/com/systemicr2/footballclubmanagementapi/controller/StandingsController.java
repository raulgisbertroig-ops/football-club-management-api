package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.dto.LeagueStandingDTO;
import com.systemicr2.footballclubmanagementapi.service.StandingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/standings")
@RequiredArgsConstructor
public class StandingsController {

    private final StandingsService standingsService;

    @GetMapping
    public ResponseEntity<List<LeagueStandingDTO>> getLeagueStandings() {
        return ResponseEntity.ok(standingsService.calculateLeagueStandings());
    }
}