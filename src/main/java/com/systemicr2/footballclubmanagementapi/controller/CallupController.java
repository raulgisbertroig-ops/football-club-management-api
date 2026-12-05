package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.model.Callup;
import com.systemicr2.footballclubmanagementapi.service.CallupService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/api/callups")
@RequiredArgsConstructor
public class CallupController {

    private final CallupService callupService;

    @PostMapping
    public ResponseEntity<Callup> addCallup(
            @RequestParam Long matchId,
            @RequestParam Long playerId,
            @RequestParam boolean isStarter,
            @RequestParam int minutesPlayed) {

        log.info("Creating callup for player {} in match {}",playerId, matchId);
        Callup newCallup = callupService.addPlayerToMatch(matchId, playerId, isStarter, minutesPlayed);
        return ResponseEntity.status(HttpStatus.CREATED).body(newCallup);
    }
}






