const STANDINGS_ENDPOINT = `${API_BASE_URL}/api/standings`;

async function loadStandings() {
    protectRoute();

    const tbody = document.getElementById("standings-body");
    const feedback = document.getElementById("standings-feedback");
    const token = getToken();

    if (!tbody || !token) {
        return;
    }

    try {
        const response = await fetch(STANDINGS_ENDPOINT, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        const standings = await response.json();
        renderStandings(tbody, feedback, Array.isArray(standings) ? standings : []);
    } catch (error) {
        console.error("Error cargando la clasificación:", error);
        feedback.textContent = "No se pudo cargar la clasificación. Revisa la consola o Render.";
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

    const gf = team.goalsFor ?? team.gf ?? 0;
    const gc = team.goalsAgainst ?? team.gc ?? 0;
    const dg = team.goalDifference ?? (gf - gc);

    const values = [
        index + 1,
        team.teamName ?? team.name ?? "Equipo",
        team.points ?? 0,
        team.matchesPlayed ?? team.played ?? 0,
        team.wins ?? team.won ?? 0,
        team.draws ?? team.drawn ?? 0,
        team.losses ?? team.lost ?? 0,
        gf,
        gc,
        dg > 0 ? `+${dg}` : dg,
    ];

    values.forEach((val) => {
        const cell = document.createElement("td");
        cell.textContent = val;
        row.appendChild(cell);
    });

    tbody.appendChild(row);
});
}

document.addEventListener("DOMContentLoaded", loadStandings);



























