package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException; // Importación crítica

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TeamService {

    private final TeamRepository teamRepository;

    @Transactional
    public Team createTeam(Team team) {
        if (teamRepository.existsByName(team.getName())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Violación de integridad: El equipo '" + team.getName() + "' ya existe."
            );
        }

        return teamRepository.save(team);
    }

    @Transactional(readOnly = true)
    public List<Team> getAllTeams() {
        return teamRepository.findAll();
    }

    @Transactional
    public Team updateTeam(Long id, Team teamDetails) {
        Team team = teamRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Equipo no encontrado con ID: " + id));
        team.setName(teamDetails.getName());

        Team updatedTeam = teamRepository.save(team);
        log.info("Team ID {} updated to '{}'", id, updatedTeam.getName());
        return updatedTeam;
    }
}