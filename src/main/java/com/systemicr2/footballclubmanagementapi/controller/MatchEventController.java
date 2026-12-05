package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.model.MatchEvent;
import com.systemicr2.footballclubmanagementapi.model.enums.EventType;
import com.systemicr2.footballclubmanagementapi.service.MatchEventService;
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
@RequestMapping("/api/matchevents")
@RequiredArgsConstructor
public class MatchEventController {

    private final MatchEventService matchEventService;

    @PostMapping
    public ResponseEntity<String> registerEvent(
            @RequestParam Long matchId,
            @RequestParam Long playerId,
            @RequestParam EventType type,
            @RequestParam int minute) {

        log.info("Registering {} event for player {} in match {} at minute {}", type, playerId, matchId, minute);
        MatchEvent savedEvent = matchEventService.registerEvent(matchId, playerId, type, minute);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Success: Event registered with ID " + savedEvent.getId());
    }
}