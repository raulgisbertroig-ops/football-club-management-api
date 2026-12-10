package com.systemicr2.footballclubmanagementapi.controller;


import com.systemicr2.footballclubmanagementapi.dto.TrainingRequestDTO;
import com.systemicr2.footballclubmanagementapi.dto.TrainingResponseDTO;
import com.systemicr2.footballclubmanagementapi.service.TrainingAttendanceService;
import com.systemicr2.footballclubmanagementapi.service.TrainingSessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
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

@Slf4j
@RestController
@RequestMapping("/api/trainings")
@RequiredArgsConstructor
public class TrainingSessionController {

    private final TrainingSessionService trainingSessionService;
    private final TrainingAttendanceService trainingAttendanceService;

    @PostMapping
    public ResponseEntity<TrainingResponseDTO> createTrainingSession(
            @Valid @RequestBody TrainingRequestDTO requestDTO) {

        log.info("Creating Training Session for team {}", requestDTO.teamId());
        TrainingResponseDTO createdSession = trainingSessionService.createTrainingSession(requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdSession);
    }

    @GetMapping
    public ResponseEntity<Page<TrainingResponseDTO>> getAllTrainingSessions(
            @PageableDefault Pageable pageable) {

        return ResponseEntity.ok(trainingSessionService.getAllTrainingSessions(pageable));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrainingResponseDTO> updateTrainingSession(
            @PathVariable Long id,
            @Valid @RequestBody TrainingRequestDTO requestDTO) {

        log.info("Updating training session with ID {}", id);
        return ResponseEntity.ok(trainingSessionService.updateTrainingSession(id, requestDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTrainingSession(@PathVariable Long id) {
        log.info("Deleting training session with ID {}", id);
        trainingSessionService.deleteTrainingSession(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/attendance")
    public ResponseEntity<?> getTrainingAttendance() {
        return ResponseEntity.ok(trainingAttendanceService.getAllAttendance());
    }
}
