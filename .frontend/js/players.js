const TEAMS_ENDPOINT = `${API_BASE_URL}/api/teams`;
const PLAYERS_ENDPOINT = `${API_BASE_URL}/api/players`;
const MY_TEAM_KEY = "dtfutbol_my_team_id";

let currentTeamId = null;
let myTeamId = null;
let allTeams = [];

function getAuthHeaders() {
    return {
        "Authorization": `Bearer ${getToken()}`,
        "Content-Type": "application/json",
    };
}

function getQueryTeamId() {
    const params = new URLSearchParams(window.location.search);
    const val = params.get("teamId");
    return val ? Number(val) : null;
}

function isCoachRecord(player) {
    const pos = (player.position || "").toLowerCase();
    return player.shirtNumber == null || pos.includes("entrenador") || pos.includes("coach");
}

function normalizeStatus(status) {
    const s = (status || "NO_CONVOCADO").toUpperCase();
    if (s === "CONVOCADO") return "CONVOCADO";
    if (s === "BAJA" || s === "INACTIVE") return "BAJA";
    return "NO_CONVOCADO";
}

async function initSquadPage() {
    protectRoute();
    const token = getToken();
    if (!token) return;

    const savedMyTeam = localStorage.getItem(MY_TEAM_KEY);
    myTeamId = savedMyTeam ? Number(savedMyTeam) : null;

    try {
        const res = await fetch(TEAMS_ENDPOINT, {method: "GET", headers: getAuthHeaders()});
        if (res.status === 401 || res.status === 403) {
            logout();
            return;
        }
        if (!res.ok) throw new Error(`Error HTTP Teams ${res.status}`);

        allTeams = await res.json();

        if (!myTeamId && allTeams.length > 0) {
            const alcanar = allTeams.find((t) => (t.name || "").toUpperCase().includes("ALCANAR")) || allTeams[0];
            myTeamId = alcanar.id;
            localStorage.setItem(MY_TEAM_KEY, String(myTeamId));
        }

        currentTeamId = getQueryTeamId() || myTeamId || (allTeams[0]?.id ?? null);
        populateTeamSelector();
        if (currentTeamId) {
            await loadPlayers(currentTeamId);
        }
    } catch (error) {
        console.error("Error iniciando plantilla:", error);
        document.getElementById("players-status").textContent = "No se pudieron cargar los equipos.";
    }
}

function populateTeamSelector() {
    const select = document.getElementById("squad-team-select");
    if (!select) return;
    select.textContent = "";

    allTeams.forEach((team) => {
        const opt = document.createElement("option");
        opt.value = team.id;
        opt.textContent = team.id === myTeamId ? `${team.name} (Mi Equipo)` : team.name;
        if (team.id === currentTeamId) opt.selected = true;
        select.appendChild(opt);
    });
}

async function loadPlayers(teamId) {
    const listEl = document.getElementById("players-list");
    const statusEl = document.getElementById("players-status");
    const titleEl = document.getElementById("squad-title");
    const modeEl = document.getElementById("squad-mode-badge");

    const team = allTeams.find((t) => t.id === teamId);
    const isMine = teamId === myTeamId;

    if (titleEl) titleEl.textContent = team ? team.name : "Plantilla";
    if (modeEl) {
        modeEl.textContent = isMine
            ? "Tu equipo · Puedes gestionar convocatorias, dorsales y bajas."
            : "Equipo rival · Modo solo lectura.";
    }

    statusEl.textContent = "Cargando plantilla...";
    listEl.textContent = "";

    try {
        const res = await fetch(`${PLAYERS_ENDPOINT}/team/${teamId}`, {
            method: "GET",
            headers: getAuthHeaders(),
        });

        if (res.status === 401 || res.status === 403) {
            logout();
            return;
        }
        if (!res.ok) throw new Error(`Error HTTP Players ${res.status}`);

        const records = await res.json();
        renderSquad(Array.isArray(records) ? records : [], isMine);
    } catch (error) {
        console.error("Error cargando jugadores:", error);
        statusEl.textContent = "No se pudo cargar la plantilla. Revisa la consola o Render.";
    }
}

function renderSquad(records, isMine) {
    const coachSection = document.getElementById("coach-section");
    const coachList = document.getElementById("coach-list");
    const listEl = document.getElementById("players-list");
    const statusEl = document.getElementById("players-status");

    const coaches = records.filter(isCoachRecord);
    const players = records.filter((p) => !isCoachRecord(p));

    // Cuerpo técnico (Opción 2A)
    if (coaches.length > 0) {
        coachSection.hidden = false;
        coachList.textContent = coaches
            .map((c) => `${c.name}${c.position ? ` · ${c.position}` : ""}`)
            .join("  |  ");
    } else {
        coachSection.hidden = true;
    }
    let called = 0;
    let uncalled = 0;
    let inactive = 0;

    players.forEach((p) => {
        const st = normalizeStatus(p.status);
        if (st === "CONVOCADO") called++;
        else if (st === "BAJA") inactive++;
        else uncalled++;
    });

    document.getElementById("count-called").textContent = called;
    document.getElementById("count-uncalled").textContent = uncalled;
    document.getElementById("count-inactive").textContent = inactive;

    listEl.textContent = "";
    if (players.length === 0) {
        statusEl.textContent = "Todavía no hay jugadores inscritos en este equipo.";
        return;
    }

    statusEl.textContent = `${players.length} jugadores inscritos`;

    const order = {CONVOCADO: 0, NO_CONVOCADO: 1, BAJA: 2};
    const sorted = [...players].sort((a, b) => {
        const diff = order[normalizeStatus(a.status)] - order[normalizeStatus(b.status)];
        if (diff !== 0) return diff;
        return (a.shirtNumber ?? 999) - (b.shirtNumber ?? 999);
    });

    sorted.forEach((player) => listEl.appendChild(createPlayerCard(player, isMine)));
}

function createPlayerCard(player, isMine) {
    const status = normalizeStatus(player.status);

    const card = document.createElement("article");
    card.className = `card player-card status-${status.toLowerCase()}`;

    const top = document.createElement("div");
    top.className = "player-card-head";

    const numberBadge = document.createElement("span");
    numberBadge.className = "player-number";
    numberBadge.textContent = `#${player.shirtNumber ?? "-"}`;

    const info = document.createElement("div");
    const nameEl = document.createElement("h3");
    nameEl.textContent = player.name || "Sin nombre";

    const posEl = document.createElement("p");
    posEl.className = "player-position";
    posEl.textContent = player.position || "Sin posición";

    info.append(nameEl, posEl);

    const pill = document.createElement("span");
    pill.className = `status-pill pill-${status.toLowerCase()}`;
    pill.textContent =
        status === "CONVOCADO" ? "Convocado" :
            status === "BAJA" ? "Baja" : "No convocado";

    top.append(numberBadge, info, pill);
    card.appendChild(top);

    if (isMine) {
        const actions = document.createElement("div");
        actions.className = "card-actions player-actions";

        if (status !== "BAJA") {
            const toggleBtn = document.createElement("button");
            toggleBtn.type = "button";
            toggleBtn.className = "btn btn-card";
            toggleBtn.textContent = status === "CONVOCADO" ? "Desconvocar" : "Convocar";
            toggleBtn.addEventListener("click", () => {
                const nextStatus = status === "CONVOCADO" ? "NO_CONVOCADO" : "CONVOCADO";
                updatePlayerData(player, { status: nextStatus });
            });

            const numberBtn = document.createElement("button");
            numberBtn.type = "button";
            numberBtn.className = "btn btn-card";
            numberBtn.textContent = "Dorsal";
            numberBtn.addEventListener("click", () => promptShirtNumberChange(player));

            const leaveBtn = document.createElement("button");
            leaveBtn.type = "button";
            leaveBtn.className = "btn btn-card btn-muted";
            leaveBtn.textContent = "Baja";
            leaveBtn.addEventListener("click", () => {
                if (confirm(`¿Dar de baja a ${player.name}? Seguirá visible en el historial.`)) {
                    updatePlayerData(player, { status: "BAJA" });
                }
            });

            actions.append(toggleBtn, numberBtn, leaveBtn);
        } else {
            const reactivateBtn = document.createElement("button");
            reactivateBtn.type = "button";
            reactivateBtn.className = "btn-btn-card";
            reactivateBtn.textContent = "Reactivar (Alta)";
            reactivateBtn.addEventListener("click", () => {
                if (confirm(`¿Reactivar a ${player.name} en la plantilla activa?`)) {
                    updatePlayerData(player, { status: "NO_CONVOCADO" });
                }
            });
            actions.appendChild(reactivateBtn);
        }

        card.appendChild(actions);
    }

    return card;
}

async function promptShirtNumberChange(player) {
    const input = prompt(`Nuevo dorsal para ${player.name} (actual: #${player.shirtNumber}):`, player.shirtNumber);
    if (input === null) return;

    const newNumber = Number(input.trim());
    if (!Number.isInteger(newNumber) || newNumber < 1 || newNumber > 99) {
        alert("Introduce un dorsalválido entre 1 y 99.");
        return;
    }

    if (newNumber === player.shirtNumber) return;

    const confirmed = confirm(
        `¿Estas seguro de que quieres cambiar el dorsal de ${player.name} del #${player.shirtNumber} al #${newNumber}?`
    );
    if (!confirmed) return;

    await updatePlayerData(player, {shirtNumber: newNumber});
}

async function updatePlayerData(player, changes) {
    const payload = {
        name: player.name,
        position: player.position,
        shirtNumber: changes.shirtNumber !== undefined ? changes.shirtNumber : player.shirtNumber,
        status: changes.status !== undefined ? changes.status : normalizeStatus(player.status),
    };

    try {
        const res = await fetch(`${PLAYERS_ENDPOINT}/${player.id}`, {
            method: "PUT",
            headers: getAuthHeaders(),
            body: JSON.stringify(payload),
        });

        if (res.status === 401 || res.status === 403) {
            logout();
            return;
        }

        if (!res.ok) {
            const errorText = await res.text();
            let msg = "No se pudo actualizar el jugador.";
            try {
                const parsed = JSON.parse(errorText);
                if (parsed.message) msg = parsed.message;
            } catch (_) {
            }
            alert(msg);
            return;
        }

        await loadPlayers(currentTeamId);
    } catch (error) {
        console.error("Error actualizando jugador:", error);
        alert("Error de conexión al actualizar el jugador.");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initSquadPage();

    const select = document.getElementById("squad-team-select");
    if (select) {
        select.addEventListener("change", (event) => {
            currentTeamId = Number(event.target.value);
            loadPlayers(currentTeamId);
        });
    }
});




































