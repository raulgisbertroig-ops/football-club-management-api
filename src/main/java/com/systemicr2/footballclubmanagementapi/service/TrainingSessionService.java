package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.dto.TrainingRequestDTO;
import com.systemicr2.footballclubmanagementapi.dto.TrainingResponseDTO;
import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.model.TrainingSession;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import com.systemicr2.footballclubmanagementapi.repository.TrainingSessionRepository;
import com.systemicr2.footballclubmanagementapi.repository.TrainingAttendanceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class TrainingSessionService {

    private final TrainingSessionRepository trainingSessionRepository;
    private final TeamRepository teamRepository;
    private final TrainingAttendanceRepository trainingAttendanceRepository;

    @Transactional
    public TrainingResponseDTO createTrainingSession(TrainingRequestDTO requestDTO) {
        Team realTeam = teamRepository.findById(requestDTO.teamId())
                .orElseThrow(() -> new RuntimeException("Error: El equipo con ID " + requestDTO.teamId() + " no existe."));

        TrainingSession newSession = new TrainingSession();
        applyRequestToSession(newSession, requestDTO, realTeam);

        TrainingSession savedSession = trainingSessionRepository.save(newSession);
        log.info("Training session ID {} created for team '{}'", savedSession.getId(), realTeam.getName());
        return toResponseDTO(savedSession);
    }

    @Transactional
    public TrainingResponseDTO updateTrainingSession(Long id, TrainingRequestDTO requestDTO) {
        TrainingSession existingSession = trainingSessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Error: La sesión de entrenamiento con ID " + id + " no existe."));

        Team realTeam = teamRepository.findById(requestDTO.teamId())
                .orElseThrow(() -> new RuntimeException("Error: El equipo con ID " + requestDTO.teamId() + " no existe."));

        applyRequestToSession(existingSession, requestDTO, realTeam);

        TrainingSession updatedSession = trainingSessionRepository.save(existingSession);
        log.info("Training session ID {} updated", id);
        return toResponseDTO(updatedSession);
    }

    @Transactional(readOnly = true)
    public Page<TrainingResponseDTO> getAllTrainingSessions(Pageable pageable) {
        return trainingSessionRepository.findAllWithTeams(pageable)
                .map(this::toResponseDTO);
    }

    @Transactional
    public void deleteTrainingSession(Long id) {
        if (!trainingSessionRepository.existsById(id)) {
            throw new RuntimeException("Error: No se puede borrar. La sesión con ID " + id + " no existe.");
        }
        trainingAttendanceRepository.deleteByTrainingSessionId(id);
        trainingSessionRepository.deleteById(id);
        log.info("Training session ID {} deleted", id);
    }

    private void applyRequestToSession(TrainingSession session, TrainingRequestDTO dto, Team team) {
        session.setDate(dto.date());
        session.setDurationMinutes(dto.durationMinutes());
        session.setObjective(dto.objective());
        session.setTeam(team);
        session.setWarmUp(dto.warmUp());
        session.setMainPart(dto.mainPart());
        session.setCoolDown(dto.coolDown());
        session.setEquipment(dto.equipment());
        session.setCoachingPoints(dto.coachingPoints());
    }

    private TrainingResponseDTO toResponseDTO(TrainingSession session) {
        return new TrainingResponseDTO(
                session.getId(),
                session.getDate(),
                session.getDurationMinutes(),
                session.getObjective(),
                session.getTeam().getName(),
                session.getWarmUp(),
                session.getMainPart(),
                session.getCoolDown(),
                session.getEquipment(),
                session.getCoachingPoints()
        );
    }
}