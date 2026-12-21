const STANDINGS_ENDPOINT = `${API_BASE_URL}/api/standings`;
const MATCHES_ENDPOINT = `${API_BASE_URL}/api/matches`;
const SYNC_ENDPOINT = `${API_BASE_URL}/api/league-sync`;

// Respaldo de las Jornadas 1-8 (40 partidos de cemontsia.cat) mientras no se exponga GET /api/matches
const FALLBACK_MATCHES = [
    // Jornada 1
    { round: 1, date: "10/10/2026 10:00", home: "CF SANTA BÀRBARA", away: "CF AMPOSTA ROIG", hg: 3, ag: 3 },
    { round: 1, date: "10/10/2026 12:00", home: "CF MASDENVERGE", away: "EFB ULLDECONA", hg: 2, ag: 5 },
    { round: 1, date: "10/10/2026 12:15", home: "CF AMPOSTA BLANC", away: "ATLÈTIC BAIX MAESTRAT", hg: 5, ag: 4 },
    { round: 1, date: "10/10/2026 12:30", home: "AEFB ALCANAR BLAU", away: "UE SANT JAUME", hg: 10, ag: 3 },
    { round: 1, date: "11/10/2026 09:30", home: "CF AMPOSTA NEGRE", away: "CF AMPOSTA GROC", hg: 2, ag: 2 },
    // Jornada 2
    { round: 2, date: "17/10/2026 10:00", home: "UE SANT JAUME", away: "CF MASDENVERGE", hg: 1, ag: 5 },
    { round: 2, date: "17/10/2026 10:45", home: "CF AMPOSTA GROC", away: "CF SANTA BÀRBARA", hg: 2, ag: 7 },
    { round: 2, date: "17/10/2026 11:00", home: "ATLÈTIC BAIX MAESTRAT", away: "CF AMPOSTA NEGRE", hg: 5, ag: 0 },
    { round: 2, date: "18/10/2026 09:30", home: "CF AMPOSTA ROIG", away: "AEFB ALCANAR BLAU", hg: 2, ag: 1 },
    { round: 2, date: "05/11/2026 18:15", home: "EFB ULLDECONA", away: "CF AMPOSTA BLANC", hg: 3, ag: 4 },
    // Jornada 3
    { round: 3, date: "24/10/2026 10:00", home: "UE SANT JAUME", away: "CF AMPOSTA ROIG", hg: 0, ag: 2 },
    { round: 3, date: "24/10/2026 10:15", home: "CF SANTA BÀRBARA", away: "ATLÈTIC BAIX MAESTRAT", hg: 4, ag: 6 },
    { round: 3, date: "24/10/2026 10:45", home: "CF AMPOSTA NEGRE", away: "EFB ULLDECONA", hg: 1, ag: 4 },
    { round: 3, date: "25/10/2026 09:30", home: "AEFB ALCANAR BLAU", away: "CF AMPOSTA GROC", hg: 2, ag: 0 },
    { round: 3, date: "25/10/2026 11:15", home: "CF MASDENVERGE", away: "CF AMPOSTA BLANC", hg: 2, ag: 12 },
    // Jornada 4
    { round: 4, date: "07/11/2026 16:00", home: "CF AMPOSTA BLANC", away: "CF AMPOSTA NEGRE", hg: 8, ag: 0 },
    { round: 4, date: "08/11/2026 10:00", home: "CF AMPOSTA ROIG", away: "CF MASDENVERGE", hg: 0, ag: 1 },
    { round: 4, date: "08/11/2026 10:00", home: "ATLÈTIC BAIX MAESTRAT", away: "AEFB ALCANAR BLAU", hg: 11, ag: 3 },
    { round: 4, date: "08/11/2026 11:00", home: "EFB ULLDECONA", away: "CF SANTA BÀRBARA", hg: 4, ag: 4 },
    { round: 4, date: "08/11/2026 11:15", home: "CF AMPOSTA GROC", away: "UE SANT JAUME", hg: 2, ag: 2 },
    // Jornada 5
    { round: 5, date: "14/11/2026 10:00", home: "UE SANT JAUME", away: "ATLÈTIC BAIX MAESTRAT", hg: 0, ag: 5 },
    { round: 5, date: "15/11/2026 09:00", home: "CF AMPOSTA ROIG", away: "CF AMPOSTA GROC", hg: 3, ag: 0 },
    { round: 5, date: "15/11/2026 10:15", home: "CF MASDENVERGE", away: "CF AMPOSTA NEGRE", hg: 5, ag: 2 },
    { round: 5, date: "15/11/2026 11:00", home: "AEFB ALCANAR BLAU", away: "EFB ULLDECONA", hg: 3, ag: 4 },
    { round: 5, date: "15/11/2026 12:00", home: "CF SANTA BÀRBARA", away: "CF AMPOSTA BLANC", hg: 5, ag: 5 },
    // Jornada 6
    { round: 6, date: "20/11/2026 18:45", home: "ATLÈTIC BAIX MAESTRAT", away: "CF AMPOSTA ROIG", hg: 6, ag: 0 },
    { round: 6, date: "21/11/2026 10:45", home: "CF AMPOSTA NEGRE", away: "CF SANTA BÀRBARA", hg: 1, ag: 3 },
    { round: 6, date: "21/11/2026 11:30", home: "EFB ULLDECONA", away: "UE SANT JAUME", hg: 3, ag: 1 },
    { round: 6, date: "22/11/2026 11:15", home: "CF AMPOSTA BLANC", away: "AEFB ALCANAR BLAU", hg: 6, ag: 1 },
    { round: 6, date: "22/11/2026 12:30", home: "CF AMPOSTA GROC", away: "CF MASDENVERGE", hg: 3, ag: 9 },
    // Jornada 7
    { round: 7, date: "28/11/2026 10:00", home: "CF MASDENVERGE", away: "CF SANTA BÀRBARA", hg: 0, ag: 8 },
    { round: 7, date: "28/11/2026 10:00", home: "UE SANT JAUME", away: "CF AMPOSTA BLANC", hg: 0, ag: 10 },
    { round: 7, date: "28/11/2026 11:00", home: "AEFB ALCANAR BLAU", away: "CF AMPOSTA NEGRE", hg: 1, ag: 1 },
    { round: 7, date: "29/11/2026 09:30", home: "CF AMPOSTA ROIG", away: "EFB ULLDECONA", hg: 2, ag: 6 },
    { round: 7, date: "29/11/2026 12:30", home: "CF AMPOSTA GROC", away: "ATLÈTIC BAIX MAESTRAT", hg: 1, ag: 6 },
    // Jornada 8
    { round: 8, date: "12/12/2026 10:00", home: "EFB ULLDECONA", away: "CF AMPOSTA GROC", hg: 2, ag: 1 },
    { round: 8, date: "12/12/2026 10:00", home: "CF AMPOSTA BLANC", away: "CF AMPOSTA ROIG", hg: 2, ag: 0 },
    { round: 8, date: "12/12/2026 12:00", home: "CF MASDENVERGE", away: "ATLÈTIC BAIX MAESTRAT", hg: 1, ag: 11 },
    { round: 8, date: "12/12/2026 12:45", home: "CF AMPOSTA NEGRE", away: "UE SANT JAUME", hg: 1, ag: 11 },
    { round: 8, date: "13/12/2026 10:30", home: "CF SANTA BÀRBARA", away: "AEFB ALCANAR BLAU", hg: 9, ag: 2 }
];

let allMatches = [];

async function loadStandings() {
    const tbody = document.getElementById("standings-body");
    const feedback = document.getElementById("standings-feedback");
    const token = getToken();
    if (!tbody || !token) return;

    try {
        const response = await fetch(STANDINGS_ENDPOINT, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            }
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const standings = await response.json();
        renderStandings(tbody, feedback, Array.isArray(standings) ? standings : []);
    } catch (error) {
        console.error("Error cargando la clasificación:", error);
        feedback.textContent = "No se pudo cargar la clasificación. Revisa si Render está despierto.";
    }
}

function renderStandings(tbody, feedback, standings) {
    tbody.textContent = "";
    if (standings.length === 0) {
        feedback.textContent = "Todavía no hay datos de clasificación disponibles.";
        return;
    }
    feedback.textContent = "";

    standings.forEach((team, index) => {
        const row = document.createElement("tr");
        const name = String(team.teamName ?? team.name ?? "Equipo");
        if (name.toUpperCase().includes("ALCANAR")) {
            row.classList.add("highlight-alcanar");
        }

        const gf = team.goalsFor ?? team.gf ?? 0;
        const gc = team.goalsAgainst ?? team.gc ?? 0;
        const dg = team.goalDifference ?? (gf - gc);

        const values = [
            index + 1,
            name,
            team.points ?? 0,
            team.matchesPlayed ?? team.played ?? 0,
            team.wins ?? team.won ?? 0,
            team.draws ?? team.drawn ?? 0,
            team.losses ?? team.lost ?? 0,
            gf,
            gc,
            dg > 0 ? `+${dg}` : dg
        ];

        values.forEach((val) => {
            const cell = document.createElement("td");
            cell.textContent = val;
            row.appendChild(cell);
        });
        tbody.appendChild(row);
    });
}

async function loadMatches() {
    const noteEl = document.getElementById("results-source-note");
    const token = getToken();
    if (!noteEl || !token) return;

    try {
        const response = await fetch(MATCHES_ENDPOINT, {
            method: "GET",
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (response.ok) {
            const data = await response.json();
            if (Array.isArray(data) && data.length > 0) {
                allMatches = data.map((m) => ({
                    round: m.round ?? null,
                    date: formatApiDate(m.matchDate),
                    home: m.homeTeamName ?? m.homeTeam?.name ?? "Local",
                    away: m.awayTeamName ?? m.awayTeam?.name ?? "Visitante",
                    hg: m.homeGoals,
                    ag: m.awayGoals
                }));
                noteEl.textContent = `Datos en directo desde MySQL (${allMatches.length} partidos).`;
                populateRoundFilter(allMatches);
                const filterEl = document.getElementById("round-filter");
                const latestRound = filterEl && filterEl.options.length > 1 ? filterEl.options[1].value : "ALL";
                if (filterEl) filterEl.value = latestRound;
                renderMatches(latestRound);
                return;
            }
        }
    } catch (err) {
        console.warn("GET /api/matches no disponible aún, usando respaldo J1-J8:", err);
    }

    allMatches = FALLBACK_MATCHES;
    noteEl.textContent = "Resultados J1–J8 guardados desde cemontsia.cat (la clasificación de arriba sí se calcula en directo desde MySQL).";
    populateRoundFilter(allMatches);
    renderMatches("ALL");
}

function formatApiDate(raw) {
    if (!raw) return "";
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw);
    return d.toLocaleString("es-ES", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit"
    });
}

function populateRoundFilter(matches) {
    const select = document.getElementById("round-filter");
    if (!select) return;
    select.textContent = "";

    const allOpt = document.createElement("option");
    allOpt.value = "ALL";
    allOpt.textContent = "Todas las jornadas";
    select.appendChild(allOpt);

    const rounds = [...new Set(matches.map((m) => m.round).filter((r) => r !== null))];
    rounds.sort((a, b) => b - a);

    rounds.forEach((r) => {
        const opt = document.createElement("option");
        opt.value = String(r);
        opt.textContent = `Jornada ${r}`;
        select.appendChild(opt);
    });
}

function renderMatches(selectedRound) {
    const container = document.getElementById("results-list");
    if (!container) return;
    container.textContent = "";

    const filtered = selectedRound === "ALL"
        ? allMatches
        : allMatches.filter((m) => String(m.round) === selectedRound);

    if (filtered.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No hay partidos para esta selección.";
        container.appendChild(empty);
        return;
    }

    const groups = new Map();
    filtered.forEach((m) => {
        const key = m.round !== null ? `Jornada ${m.round}` : "Partidos de la liga";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(m);
    });

    // Ordenar de la jornada más reciente a la primera
    const keys = [...groups.keys()].sort((a, b) => {
        const na = parseInt(a.replace(/\D/g, ""), 10) || 0;
        const nb = parseInt(b.replace(/\D/g, ""), 10) || 0;
        return nb - na;
    });

    keys.forEach((title) => {
        const block = document.createElement("div");
        block.className = "round-block";

        const heading = document.createElement("div");
        heading.className = "round-title";
        heading.textContent = title;
        block.appendChild(heading);

        groups.get(title).forEach((m) => {
            const row = document.createElement("div");
            row.className = "match-row";
            if (m.home.toUpperCase().includes("ALCANAR") || m.away.toUpperCase().includes("ALCANAR")) {
                row.classList.add("match-alcanar");
            }

            const homeEl = document.createElement("span");
            homeEl.className = "match-home";
            homeEl.textContent = m.home;

            const scoreEl = document.createElement("span");
            scoreEl.className = "match-score";
            scoreEl.textContent = (m.hg !== null && m.hg !== undefined && m.ag !== null && m.ag !== undefined)
                ? `${m.hg} - ${m.ag}`
                : "Pendiente";

            const awayEl = document.createElement("span");
            awayEl.className = "match-away";
            awayEl.textContent = m.away;

            row.appendChild(homeEl);
            row.appendChild(scoreEl);
            row.appendChild(awayEl);

            if (m.date) {
                const metaEl = document.createElement("span");
                metaEl.className = "match-meta";
                metaEl.textContent = m.date;
                row.appendChild(metaEl);
            }
            block.appendChild(row);
        });

        container.appendChild(block);
    });
}

async function triggerSync() {
    const btn = document.getElementById("sync-league-btn");
    const feedback = document.getElementById("sync-feedback");
    const token = getToken();
    if (!btn || !feedback || !token) return;

    btn.disabled = true;
    btn.textContent = "Sincronizando...";
    feedback.className = "sync-feedback";
    feedback.textContent = "Consultando cemontsia.cat desde el backend (suele tardar 15–60 segundos)...";

    try {
        const response = await fetch(SYNC_ENDPOINT, {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` }
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = await response.json();
        const syncedLabel = result.syncedAt
            ? formatApiDate(result.syncedAt)
            : new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });

        feedback.className = "sync-feedback ok";
        feedback.textContent = `Sincronizado (${syncedLabel}): ${result.inserted ?? 0} nuevos, ${result.updated ?? 0} actualizados, ${result.skipped ?? 0} omitidos.`;

        await loadStandings();
        await loadMatches();
    } catch (error) {
        console.error("Error al sincronizar:", error);
        feedback.className = "sync-feedback err";
        feedback.textContent = "No se pudo completar la sincronización ahora. La tabla sigue mostrando los datos guardados.";
    } finally {
        btn.disabled = false;
        btn.textContent = "Sincronizar con cemontsia.cat";
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    protectRoute();

    const filter = document.getElementById("round-filter");
    if (filter) {
        filter.addEventListener("change", () => renderMatches(filter.value));
    }

    const syncBtn = document.getElementById("sync-league-btn");
    if (syncBtn) {
        syncBtn.addEventListener("click", triggerSync);
    }

    await Promise.all([loadStandings(), loadMatches()]);

    const view = new URLSearchParams(window.location.search).get("view");
    if (view === "results") {
        document.getElementById("results-section")?.scrollIntoView({ behavior: "smooth" });
    }
});