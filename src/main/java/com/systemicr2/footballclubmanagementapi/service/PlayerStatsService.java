package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.dto.PlayerStatsDTO;
import com.systemicr2.footballclubmanagementapi.model.Callup;
import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.model.enums.EventType;
import com.systemicr2.footballclubmanagementapi.repository.CallupRepository;
import com.systemicr2.footballclubmanagementapi.repository.MatchEventRepository;
import com.systemicr2.footballclubmanagementapi.repository.PlayerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PlayerStatsService {

    private final MatchEventRepository matchEventRepository;
    private final PlayerRepository playerRepository;
    private final CallupRepository callupRepository;

    @Transactional(readOnly = true)
    public long getPlayerTotalGoals(Long playerId) {
        return matchEventRepository.countByPlayerIdAndEventType(playerId, EventType.GOAL);
    }

    @Transactional(readOnly = true)
    public long getPlayerTotalYellowCards(Long playerId) {
        return matchEventRepository.countByPlayerIdAndEventType(playerId, EventType.YELLOW_CARD);
    }

    @Transactional(readOnly = true)
    public PlayerStatsDTO getPlayerStats(Long playerId) {
        log.info("Calculando estadísticas para el jugador ID: {}", playerId);

        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Jugador no encontrado con ID: " + playerId));

        List<Callup> callups = callupRepository.findByPlayerId(playerId);

        int totalMatches = callups.size();
        int totalStarted = 0;
        int totalMinutes = 0;

        for (Callup callup : callups) {
            if (callup.isStarter()) {
                totalStarted++;
            }
            totalMinutes += callup.getMinutesPlayed();
        }

        log.info("Estadisticas calculadas -> Partidos: {}, Titular: {}, Minutos: {}", playerId, totalMatches, totalStarted, totalMinutes);

        return PlayerStatsDTO.builder()
                .playerId(player.getId())
                .playerName(player.getName())
                .totalMatchesCalledUp(totalMatches)
                .totalMatchesStarted(totalStarted)
                .totalMinutesPlayed(totalMinutes)
                .build();
    }
}