package com.systemicr2.footballclubmanagementapi.service; // Ajusta el paquete si lo necesitas

import com.systemicr2.footballclubmanagementapi.model.AppUser;
import com.systemicr2.footballclubmanagementapi.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SecurityValidationService {

    private final AppUserRepository appUserRepository;

    @Transactional(readOnly = true)
    public AppUser getAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            throw new AccessDeniedException("No hay ningún usuario autenticado en el contexto de seguridad.");
        }

        String username = authentication.getName();
        return appUserRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado en la base de datos"));
    }

    @Transactional(readOnly = true)
    public void validateTeamOwnership(Long targetTeamId) {
        AppUser currentUser = getAuthenticatedUser();

        if (currentUser.getTeam() == null) {
            log.warn("Access denied for user '{}': no team assigned", currentUser.getUsername());
            throw new AccessDeniedException("El usuario autenticado no tiene ningún equipo asignado.");
        }

        if (!currentUser.getTeam().getId().equals(targetTeamId)) {
            log.warn("Acces denied for user '{}': tried to access team ID {} (assigned team ID {})",
                    currentUser.getUsername(), targetTeamId, currentUser.getTeam().getId());
            throw new AccessDeniedException("Blindaje T-60: No tienes permisos para gestionar recursos del equipo " + targetTeamId);
        }
    }
}