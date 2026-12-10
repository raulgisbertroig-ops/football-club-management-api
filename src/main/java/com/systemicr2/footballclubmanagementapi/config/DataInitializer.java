package com.systemicr2.footballclubmanagementapi.config;

import com.systemicr2.footballclubmanagementapi.model.AppUser;
import com.systemicr2.footballclubmanagementapi.model.CategoryRule;
import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.model.Player;
import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.model.TrainingSession;
import com.systemicr2.footballclubmanagementapi.model.enums.CategoryLevel;
import com.systemicr2.footballclubmanagementapi.model.enums.Modality;
import com.systemicr2.footballclubmanagementapi.repository.AppUserRepository;
import com.systemicr2.footballclubmanagementapi.repository.CategoryRuleRepository;
import com.systemicr2.footballclubmanagementapi.repository.MatchRepository;
import com.systemicr2.footballclubmanagementapi.repository.PlayerRepository;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import com.systemicr2.footballclubmanagementapi.repository.TrainingSessionRepository;
import com.systemicr2.footballclubmanagementapi.service.TrainingAttendanceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final CategoryRuleRepository categoryRuleRepository;
    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TeamRepository teamRepository;
    private final MatchRepository matchRepository;
    private final PlayerRepository playerRepository;
    private final TrainingSessionRepository trainingSessionRepository;
    private final TrainingAttendanceService trainingAttendanceService;

    @Override
    public void run(String... args) {
        seedDefaultCoach();
        seedInitialClubData();
    }

        // Solo creamos el usuario si la base de datos está vacía
    private void seedDefaultCoach() {
        if (userRepository.findByUsername("raul.coach").isEmpty()) {

            AppUser coach = new AppUser();
            coach.setUsername("raul.coach");
            coach.setPassword(passwordEncoder.encode("dtfutbol2026"));
            coach.setRole("ROLE_COACH");

            userRepository.save(coach);
            System.out.println("✅ Entrenador inicial creado y encriptado con éxito.");
        }
    }

        // Idepotencia: Solo insertamos si la tabla esta vacía
    private void seedInitialClubData() {
        if (categoryRuleRepository.count() > 0) {
        return;
    }

            CategoryRule defaultRule = new CategoryRule();
            defaultRule.setName("Amistoso Standard F11");
            defaultRule.setModality(Modality.F11);
            defaultRule.setLevel(CategoryLevel.AMATEUR);
            defaultRule.setNumberOfPeriods(2);
            defaultRule.setPeriodDurationMinutes(45);
            defaultRule.setFlyingSubstitutions(false);

            CategoryRule youthRule = new CategoryRule();
            youthRule.setName("Amistoso Base F7");
            youthRule.setModality(Modality.F7);
            youthRule.setLevel(CategoryLevel.YOUTH);
            youthRule.setNumberOfPeriods(4);
            youthRule.setPeriodDurationMinutes(12);
            youthRule.setFlyingSubstitutions(true);

            categoryRuleRepository.saveAll(List.of(defaultRule, youthRule));
            log.info("Default category rules seeded.");

            // Inyectar Equipos, Partido y Jugador para pruebas de Postman
            if (matchRepository.count() == 0) {
                Team home = new Team();
                home.setName("Real Madrid CF");
                home.setCategoryRule(defaultRule);
                teamRepository.save(home);

                Team away = new Team();
                away.setName("Rayo Vallecano FC");
                away.setCategoryRule(defaultRule);
                teamRepository.save(away);

                Match match = new Match();
                match.setMatchDate(java.time.LocalDateTime.of(2026, 9, 15, 10, 0));
                match.setHomeTeam(home);
                match.setAwayTeam(away);
                match.setCategoryRule(defaultRule);
                matchRepository.save(match);

                Player player = new Player();
                player.setDni("99999999Z");
                player.setName("Jugador Prueba");
                player.setPosition("DELANTERO");
                player.setStatus("ACTIVE");
                playerRepository.save(player);


            TrainingSession testSession = new TrainingSession();
            testSession.setTeam(home);
            trainingSessionRepository.save(testSession);

            trainingAttendanceService.markAttendance(
                    testSession,
                    player,
                    com.systemicr2.footballclubmanagementapi.model.enums.AttendanceStatus.PRESENT,
                    "Great effort in the possession drills"
            );

            log.info("Demo teams, match, player and initial training attendance seeded.");
        }
    }
}

