package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.model.Callup;
import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.repository.CallupRepository;
import com.systemicr2.footballclubmanagementapi.repository.MatchRepository;
import com.systemicr2.footballclubmanagementapi.repository.PlayerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;


@Slf4j
@Service
@RequiredArgsConstructor
public class CallupService {

    private final CallupRepository callupRepository;
    private final MatchRepository matchRepository;
    private final PlayerRepository playerRepository;

    @Transactional
    public Callup addPlayerToMatch(Long matchId, Long playerId, boolean isStarter, int minutesPlayed) {
        log.info("Iniciando proceso de convocatoria para el jugador ID: {} en el partido ID: {}", playerId, matchId);

        Match match = matchRepository.findById(matchId)
                .orElseThrow(() -> new RuntimeException("Partido no encontrado con ID:" + matchId));

        Player player = playerRepository.findById(playerId)
                .orElseThrow(() -> new RuntimeException("Jugador no encontrado con ID:" + playerId));

        if (isStarter) {
            validateStartersLimit(match, matchId);
        }

        if (minutesPlayed < 0) {
            log.warn("El jugador ID: {} tiene minutos negativos ({}). Revisa los datos de entrada.", playerId, minutesPlayed);
        }
        Callup callup = new Callup();
        callup.setMatch(match);
        callup.setPlayer(player);
        callup.setStarter(isStarter);
        callup.setMinutesPlayed(minutesPlayed);

        Callup savedCallup = callupRepository.save(callup);
        log.info("Jugador ID: {} convocado exitosamente. Titular: {}", playerId, isStarter);
        return savedCallup;
    }
    private void validateStartersLimit(Match match, Long matchId) {
        if (match.getCategoryRule() == null || match.getCategoryRule().getModality() == null) {
            throw new RuntimeException("Partido no tiene una modalidad válida configurada.");
        }

        int currentStarters = callupRepository.countByMatchIdAndIsStarter(matchId, true);
        int startersLimit = match.getCategoryRule().getModality().getStartersLimit();

        if (currentStarters >= startersLimit) {
            throw new RuntimeException("No se pueden exceder los " + startersLimit + " titulares para este partido.");
        }
    }
}


