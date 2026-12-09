package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.dto.PlayerResponseDTO;
import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.repository.PlayerRepository;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlayerService {

    private final PlayerRepository playerRepository;
    private final TeamRepository teamRepository;
    private final SecurityValidationService securityValidationService;

    @Transactional
    public Player createPlayer(Player player, Long teamId) {
        securityValidationService.validateTeamOwnership(teamId);

        Team officialTeam = teamRepository.findById(teamId)
                .orElseThrow(() -> new IllegalArgumentException("El equipo con ID " + teamId + " no existe"));

        player.setTeam(officialTeam);
        Player savedPlayer = playerRepository.save(player);
        log.info("Player '{}' (DNI: {}) created in team ID {}", savedPlayer.getName(), savedPlayer.getDni(), teamId);
        return savedPlayer;
    }

    @Transactional(readOnly = true)
    public List<Player> getAllPlayers() {
        return playerRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Player> getPlayersByTeam(Long teamId) {
        return playerRepository.findByTeamId(teamId);
    }

    @Transactional(readOnly = true)
    public Player getPlayerById(Long id) {
        return playerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Error: Jugador no encontrado en el sistema"));
    }

    @Transactional(readOnly = true)
    public PlayerResponseDTO getPlayerDTO(String dni) {
        Player player = playerRepository.findByDni(dni)
                .orElseThrow(() -> new RuntimeException("Error: Jugador no encontrado por DNI"));

        PlayerResponseDTO dto = new PlayerResponseDTO();
        dto.dni = player.getDni();
        dto.name = player.getName();
        dto.position = player.getPosition();
        dto.teamName = player.getTeam() != null ? player.getTeam().getName() : "Sin Equipo";
        dto.matchesPlayed = player.getMatchesPlayed() != null ? player.getMatchesPlayed() : 0;
        dto.goalsScored = player.getGoalsScored() != null ? player.getGoalsScored() : 0;
        dto.assists = player.getAssists() != null ? player.getAssists() : 0;

        return dto;
    }

    @Transactional
    public Player updatePlayer(Long id, Player playerDetails) {
        Player existingPlayer = getPlayerById(id);
        existingPlayer.setName(playerDetails.getName());
        existingPlayer.setPosition(playerDetails.getPosition());

        Player updatedPlayer = playerRepository.save(existingPlayer);
        log.info("Player ID {} updated", id);
        return updatedPlayer;
    }

    @Transactional
    public void deletePlayer(Long id) {
        Player playerToDelete = getPlayerById(id);
        playerRepository.delete(playerToDelete);
        log.info("Player ID {} deleted", id);
    }
}