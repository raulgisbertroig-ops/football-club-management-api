const TEAMS_ENDPOINT = `${API_BASE_URL}/api/teams`;
const STANDINGS_ENDPOINT = `${API_BASE_URL}/api/standings`;
const MY_TEAM_KEY = "dtfutbol_my_team_id";

let cachedTeams = [];
let cachedStandingsMap = new Map();

function getTeamInitials(name) {
    return (name || "DT")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");
}

function normalizeName(name) {
    return (name || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toUpperCase();
}

function getSelectedMyTeamId() {
    const saved = localStorage.getItem(MY_TEAM_KEY);
    return saved ? Number(saved) : null;
}

function setSelectedMyTeamId(teamId) {
    if (teamId) {
        localStorage.setItem(MY_TEAM_KEY, String(teamId));
    }
}

async function loadLeagueTeams() {
    protectRoute();

    const listContainer = document.getElementById("teams-list");
    const statusEl = document.getElementById("teams-status");
    const selectEl = document.getElementById("my-team-select");
    const token = getToken();

    if (!listContainer || !token) return;

    statusEl.textContent = "Cargando equipos y estadísticas...";

    const headers = {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
    };

    try {
        const [teamsRes, standingsRes] = await Promise.all([
            fetch(TEAMS_ENDPOINT, { method: "GET", headers }),
            fetch(STANDINGS_ENDPOINT, { method: "GET", headers }),
        ]);

        if (
            teamsRes.status === 401 || teamsRes.status === 403 ||
            standingsRes.status === 401 || standingsRes.status === 403
        ) {
            logout();
            return;
        }

        if (!teamsRes.ok) {
            const errorBody = await teamsRes.text();
            throw new Error(`Error HTTP Teams ${teamsRes.status}: ${errorBody}`);
        }

        const teams = await teamsRes.json();
        const standings = standingsRes.ok ? await standingsRes.json() : [];

        cachedTeams = Array.isArray(teams) ? teams : [];
        cachedStandingsMap = buildStandingsMap(Array.isArray(standings) ? standings : []);

        let myTeamId = getSelectedMyTeamId();
        if (!myTeamId && cachedTeams.length > 0) {
            const defaultTeam = cachedTeams.find((t) => normalizeName(t.name).includes("ALCANAR")) || cachedTeams[0];
            myTeamId = defaultTeam.id;
            setSelectedMyTeamId(myTeamId);
        }

        populateMyTeamSelector(selectEl, cachedTeams, myTeamId);
        renderTeams(listContainer, statusEl, cachedTeams, myTeamId);
    } catch (error) {
        console.error("Error cargando equipos de la liga:", error);
        statusEl.textContent = "No se pudieron cargar los equipos. Revisa la consola o Render.";
    }
}

function buildStandingsMap(standings) {
    const map = new Map();
    standings.forEach((row, index) => {
        const stats = {
            position: index + 1,
            points: row.points ?? 0,
            played: row.matchesPlayed ?? row.played ?? 0,
            goalsFor: row.goalsFor ?? row.gf ?? 0,
            goalsAgainst: row.goalsAgainst ?? row.gc ?? 0,
        };
        if (row.teamId != null) {
            map.set(`id:${row.teamId}`, stats);
        }
        const nameKey = normalizeName(row.teamName ?? row.name);
        if (nameKey) {
            map.set(`name:${nameKey}`, stats);
        }
    });
    return map;
}

function getStatsForTeam(team) {
    return (
        cachedStandingsMap.get(`id:${team.id}`) ||
        cachedStandingsMap.get(`name:${normalizeName(team.name)}`) || {
            position: "-",
            points: 0,
            played: 0,
            goalsFor: 0,
            goalsAgainst: 0,
        }
    );
}

function populateMyTeamSelector(selectEl, teams, myTeamId) {
    if (!selectEl) return;
    selectEl.textContent = "";

    teams.forEach((team) => {
        const option = document.createElement("option");
        option.value = team.id;
        option.textContent = team.name;
        if (team.id === myTeamId) {
            option.selected = true;
        }
        selectEl.appendChild(option);
    });
}

function renderTeams(container, statusEl, teams, myTeamId, searchQuery = "") {
    container.textContent = "";

    if (teams.length === 0) {
        statusEl.textContent = "Todavía no hay equipos registrados en la liga.";
        return;
    }

    const cleanQuery = normalizeName(searchQuery);
    const filtered = cleanQuery
        ? teams.filter((team) => normalizeName(team.name).includes(cleanQuery))
        : teams;

    if (filtered.length === 0) {
        statusEl.textContent = `No se encontraron equipos para "${searchQuery.trim()}".`;
        return;
    }

    statusEl.textContent = cleanQuery
        ? `Mostrando ${filtered.length} de ${teams.length} equipos`
        : `${teams.length} equipos en competición · Modo consulta oficial`;

    // Coloca siempre "Mi Equipo" primero y el resto ordenado por posición en liga
    const sorted = [...filtered].sort((a, b) => {
        if (a.id === myTeamId) return -1;
        if (b.id === myTeamId) return 1;
        const posA = getStatsForTeam(a).position;
        const posB = getStatsForTeam(b).position;
        return (Number(posA) || 999) - (Number(posB) || 999);
    });

    sorted.forEach((team) => {
        container.appendChild(createTeamCard(team, team.id === myTeamId));
    });
}

function createTeamCard(team, isMyTeam) {
    const stats = getStatsForTeam(team);
    const dg = stats.goalsFor - stats.goalsAgainst;

    const card = document.createElement("article");
    card.className = isMyTeam ? "card team-card team-card-mine" : "card team-card";

    const header = document.createElement("div");
    header.className = "team-card-head";

    const badge = document.createElement("span");
    badge.className = "team-badge";
    badge.textContent = getTeamInitials(team.name);

    const titleWrap = document.createElement("div");
    const roleTag = document.createElement("span");
    roleTag.className = isMyTeam ? "team-role-tag tag-mine" : "team-role-tag tag-rival";
    roleTag.textContent = isMyTeam ? "Mi Equipo" : "Rival · Solo lectura";

    const title = document.createElement("h3");
    title.textContent = team.name || "Equipo sin nombre";

    titleWrap.append(roleTag, title);
    header.append(badge, titleWrap);

    const statsRow = document.createElement("div");
    statsRow.className = "team-stats-row";
    statsRow.innerHTML = `
        <span><strong>Pos:</strong> ${stats.position}º</span>
        <span><strong>Pts:</strong> ${stats.points}</span>
        <span><strong>PJ:</strong> ${stats.played}</span>
        <span><strong>DG:</strong> ${dg > 0 ? `+${dg}` : dg}</span>
    `;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const playersLink = document.createElement("a");
    playersLink.href = `players.html?teamId=${team.id}`;
    playersLink.className = "btn btn-card";
    playersLink.textContent = isMyTeam ? "Mi Plantilla" : "Ver Plantilla";

    const boardLink = document.createElement("a");
    boardLink.href = isMyTeam ? "board.html" : `board.html?rivalId=${team.id}`;
    boardLink.className = "btn btn-card";
    boardLink.textContent = isMyTeam ? "Abrir Pizarra" : "Analizar en Pizarra";

    actions.append(playersLink, boardLink);
    card.append(header, statsRow, actions);
    return card;
}

document.addEventListener("DOMContentLoaded", () => {
    loadLeagueTeams();

    const selectEl = document.getElementById("my-team-select");
    const searchEl = document.getElementById("team-search");
    const listContainer = document.getElementById("teams-list");
    const statusEl = document.getElementById("teams-status");

    const rerender = () => {
        const currentMyTeamId = getSelectedMyTeamId();
        const query = searchEl ? searchEl.value : "";
        renderTeams(listContainer, statusEl, cachedTeams, currentMyTeamId, query);
    };

    if (selectEl) {
        selectEl.addEventListener("change", (event) => {
            setSelectedMyTeamId(Number(event.target.value));
            rerender();
        });
    }

    if (searchEl) {
        searchEl.addEventListener("input", rerender);
    }
});