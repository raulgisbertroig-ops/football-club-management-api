package com.systemicr2.footballclubmanagementapi.repository;

import com.systemicr2.footballclubmanagementapi.model.TrainingSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface TrainingSessionRepository extends JpaRepository<TrainingSession, Long> {

    @Query(value = "SELECT t FROM TrainingSession t JOIN FETCH t.team",
            countQuery = "SELECT COUNT(t) FROM TrainingSession t")
    Page<TrainingSession> findAllWithTeams(Pageable pageable);

}