package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.service.LeagueSyncService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/league-sync")
@RequiredArgsConstructor
public class LeagueSyncController {

    private final LeagueSyncService leagueSyncService;

    @PostMapping
    public ResponseEntity <Map<String, Object>> triggerSync() {
        return ResponseEntity.ok(leagueSyncService.syncLeagueResults());
    }
}