package com.systemicr2.footballclubmanagementapi.controller;

import com.systemicr2.footballclubmanagementapi.dto.PlayerResponseDTO;
import com.systemicr2.footballclubmanagementapi.dto.PlayerStatsDTO;
import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.service.PlayerService;
import com.systemicr2.footballclubmanagementapi.service.PlayerStatsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/players")
@RequiredArgsConstructor
public class PlayerController {

    private final PlayerService playerService;
    private final PlayerStatsService playerStatsService;

    @PostMapping("/team/{teamId}")
    public ResponseEntity<Player> createPlayer(
            @Valid @RequestBody Player player,
            @PathVariable Long teamId) {

        log.info("Creating player '{}' for team {}", player.getName(), teamId);
        Player savedPlayer = playerService.createPlayer(player, teamId);
        return ResponseEntity.status(HttpStatus.CREATED).body(savedPlayer);
    }

    @GetMapping
    public ResponseEntity<List<Player>> getAllPlayers() {
        return ResponseEntity.ok(playerService.getAllPlayers());
    }

    @GetMapping("/{dni}")
    public ResponseEntity<PlayerResponseDTO> getPlayer(@PathVariable String dni) {
        return ResponseEntity.ok(playerService.getPlayerDTO(dni));
    }

    @GetMapping("/team/{teamId}")
    public ResponseEntity<List<Player>> getPlayersByTeam(@PathVariable Long teamId) {
        return ResponseEntity.ok(playerService.getPlayersByTeam(teamId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Player> updatePlayer(
            @PathVariable Long id,
            @RequestBody Player playerDetails) {

        log.info("Updating player with ID {}", id);
        return ResponseEntity.ok(playerService.updatePlayer(id, playerDetails));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePlayer(@PathVariable Long id) {
        log.info("Deleting player with ID {}", id);
        playerService.deletePlayer(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{playerId}/stats")
    public ResponseEntity<PlayerStatsDTO> getPlayerStats(@PathVariable Long playerId) {
        return ResponseEntity.ok(playerStatsService.getPlayerStats(playerId));
    }
}