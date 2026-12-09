package com.systemicr2.footballclubmanagementapi.repository;

import com.systemicr2.footballclubmanagementapi.model.MatchEvent;
import com.systemicr2.footballclubmanagementapi.model.enums.EventType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MatchEventRepository extends JpaRepository<MatchEvent, Long> {

    long countByPlayerIdAndEventType(Long playerId, EventType eventType);
}