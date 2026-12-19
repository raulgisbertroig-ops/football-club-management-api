package com.systemicr2.footballclubmanagementapi.repository;

import com.systemicr2.footballclubmanagementapi.model.Player;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PlayerRepository extends JpaRepository<Player, Long> {

    List<Player> findByTeamId(Long teamId);

    Optional<Player> findByDni(String dni);

    boolean existsByTeamIdAndShirtNumberAndStatusNotAndIdNot(
            Long teamId, Integer shirtNumber, String status, Long id);

}