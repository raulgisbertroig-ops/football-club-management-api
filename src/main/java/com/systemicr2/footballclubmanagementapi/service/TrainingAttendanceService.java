package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.model.TrainingAttendance;
import com.systemicr2.footballclubmanagementapi.model.TrainingSession;
import com.systemicr2.footballclubmanagementapi.model.enums.AttendanceStatus;
import com.systemicr2.footballclubmanagementapi.repository.TrainingAttendanceRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TrainingAttendanceService {

    private final TrainingAttendanceRepository attendanceRepository;

    @Transactional
    public TrainingAttendance markAttendance(TrainingSession session, Player player, AttendanceStatus status, String notes) {

        TrainingAttendance attendance = new TrainingAttendance();
        attendance.setTrainingSession(session);
        attendance.setPlayer(player);
        attendance.setStatus(status);
        attendance.setNotes(notes);

        TrainingAttendance savedAttendance = attendanceRepository.save(attendance);
        log.info("Attendance recorded for player ID {} in session ID {}: {}",
                player.getId(), session.getId(), status);
        return savedAttendance;
    }

    @Transactional(readOnly = true)
    public List<TrainingAttendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }
}

