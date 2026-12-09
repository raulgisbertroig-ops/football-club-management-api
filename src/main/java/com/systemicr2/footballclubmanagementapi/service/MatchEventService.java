package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.model.MatchEvent;
import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.model.enums.EventType;
import com.systemicr2.footballclubmanagementapi.repository.CallupRepository;
import com.systemicr2.footballclubmanagementapi.repository.MatchEventRepository;
import com.systemicr2.footballclubmanagementapi.repository.MatchRepository;
import com.systemicr2.footballclubmanagementapi.repository.PlayerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class MatchEventService {

    private final MatchEventRepository matchEventRepository;
    private final MatchRepository matchRepository;
    private final PlayerRepository playerRepository;
    private final CallupRepository callupRepository;

    @Transactional
    public MatchEvent registerEvent(Long matchId, Long playerId, EventType type, int minute) {
        log.info("Intentando registrar evento {} para el jugador {} en el partido {} (Minuto {}", type, playerId, matchId, minute);

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Partido no encontrado con ID: " + matchId));

        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Jugador no encontrado con ID: " + playerId));

        boolean isCalledUp = callupRepository.existsByMatchIdAndPlayerId(matchId, playerId);

        if (!isCalledUp) {
            log.error("Violación de integridad: El jugador {} no esta convocado para el partido {}", playerId, matchId);
            throw new RuntimeException("Operación rechazada: El jugador no pertenece a la convocatoria de este partido.");
        }

        if (minute < 0 || minute > 120) {
            throw new RuntimeException("El minuto invalido: " + minute);
        }

        MatchEvent event = new MatchEvent();
        event.setMatch(match);
        event.setPlayer(player);
        event.setEventType(type);
        event.setMatchMinute(minute);

        MatchEvent savedEvent = matchEventRepository.save(event);
        log.info("Evento registrado con éxito en la base de datos conID: {}", savedEvent.getId());
        return savedEvent;
    }
}




