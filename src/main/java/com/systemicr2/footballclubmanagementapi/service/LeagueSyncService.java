package com.systemicr2.footballclubmanagementapi.service;

import com.systemicr2.footballclubmanagementapi.model.CategoryRule;
import com.systemicr2.footballclubmanagementapi.model.Match;
import com.systemicr2.footballclubmanagementapi.model.Team;
import com.systemicr2.footballclubmanagementapi.repository.CategoryRuleRepository;
import com.systemicr2.footballclubmanagementapi.repository.MatchRepository;
import com.systemicr2.footballclubmanagementapi.repository.TeamRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class LeagueSyncService {

    private static final String BASE_URL = "https://cemontsia.cat/gestioesportiva/resultats/152?page=";
    private static final int TOTAL_PAGES = 18;
    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private final MatchRepository matchRepository;
    private final TeamRepository teamRepository;
    private final CategoryRuleRepository categoryRuleRepository;

    @Scheduled(cron = "0 0 22 * * SAT,SUN", zone = "Europe/Madrid")
    public void scheduledSync() {
        log.info("Iniciando sincronización automática programada (22:00 Sáb/Dom)...");
        syncLeagueResults();
    }

    @Transactional
    public Map<String, Object> syncLeagueResults() {
        CategoryRule rule = categoryRuleRepository.findAll().stream()
                .filter(r -> "Benjamín F7 Montsià".equalsIgnoreCase(r.getName()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Regla 'Benjamín F7 Montsià' no encontrada en BD."));

        Map<String, Team> teamsByName = new HashMap<>();
        for (Team team : teamRepository.findAll()) {
            if (team.getName() != null) {
                teamsByName.put(normalize(team.getName()), team);
            }
        }

        int inserted = 0;
        int updated = 0;
        int skipped = 0;

        for (int page = 1; page <= TOTAL_PAGES; page++) {
            try {
                Document doc = Jsoup.connect(BASE_URL + page)
                        .userAgent("Mozilla/5.0")
                        .timeout(15000)
                        .get();

                Element table = doc.selectFirst("table.table.table-sm");
                if (table == null) continue;

                Elements rows = table.select("tbody tr.bg-color2");

                for (int i = 0; i + 2 < rows.size(); i += 3) {
                    Elements metaTds = rows.get(i).select("td");
                    Elements teamTds = rows.get(i + 1).select("td");
                    Elements scoreTds = rows.get(i + 2).select("td");

                    if (metaTds.size() < 6 || teamTds.size() < 3 || scoreTds.size() < 3) {
                        skipped++;
                        continue;
                    }

                    String dateStr = metaTds.get(3).text().trim();
                    String timeStr = metaTds.get(5).text().trim();
                    String homeName = normalize(teamTds.get(0).text());
                    String awayName = normalize(teamTds.get(2).text());

                    Team homeTeam = teamsByName.get(homeName);
                    Team awayTeam = teamsByName.get(awayName);

                    if (homeTeam == null || awayTeam == null) {
                        log.warn("Equipo no encontrado en BD: '{}' vs '{}'", homeName, awayName);
                        skipped++;
                        continue;
                    }

                    LocalDateTime matchDate = parseDateTime(dateStr, timeStr);
                    Integer homeGoals = parseGoals(scoreTds.get(0).text());
                    Integer awayGoals = parseGoals(scoreTds.get(2).text());

                    Optional<Match> existingOpt = matchRepository
                            .findByHomeTeamIdAndAwayTeamIdAndCategoryRuleId(
                                    homeTeam.getId(), awayTeam.getId(), rule.getId());

                    if (existingOpt.isPresent()) {
                        Match existing = existingOpt.get();
                        if (matchDate != null) existing.setMatchDate(matchDate);
                        existing.setHomeGoals(homeGoals);
                        existing.setAwayGoals(awayGoals);
                        matchRepository.save(existing);
                        updated++;
                    } else {
                        Match match = new Match();
                        match.setHomeTeam(homeTeam);
                        match.setAwayTeam(awayTeam);
                        match.setCategoryRule(rule);
                        match.setMatchDate(matchDate != null ? matchDate : LocalDateTime.now());
                        match.setHomeGoals(homeGoals);
                        match.setAwayGoals(awayGoals);
                        matchRepository.save(match);
                        inserted++;
                    }
                }
            } catch (Exception e) {
                log.error("Error leyendo la jornada {} desde cemontsia.cat: {}", page, e.getMessage());
            }
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("inserted", inserted);
        summary.put("updated", updated);
        summary.put("skipped", skipped);
        summary.put("syncedAt", LocalDateTime.now().toString());
        log.info("Sincronización finalizada: {}", summary);
        return summary;
    }

    private String normalize(String text) {
        return text == null ? "" : text.trim().replaceAll("\\s+", " ").toUpperCase(Locale.ROOT);
    }

    private LocalDateTime parseDateTime(String dateStr, String timeStr) {
        if (dateStr == null || dateStr.isBlank()) return null;
        String safeTime = (timeStr == null || timeStr.isBlank()) ? "00:00" : timeStr.trim();
        try {
            return LocalDateTime.parse(dateStr.trim() + " " + safeTime, DATE_TIME_FORMATTER);
        } catch (Exception e) {
            return null;
        }
    }

    private Integer parseGoals(String raw) {
        if (raw == null || raw.isBlank()) return null;
        try {
            return Integer.valueOf(raw.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}