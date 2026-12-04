const TRAININGS_ENDPOINT = `${API_BASE_URL}/api/trainings`;

async function loadTrainings() {
    // 1. Si no hay JWT en localStorage, expulsa al usuario a index.html
    protectRoute();

    const listContainer = document.getElementById("trainings-list");
    const token = getToken();

    if (!listContainer || !token) {
        return;
    }

    listContainer.textContent = "Cargando entrenamientos...";

    try {
        const response = await fetch(TRAININGS_ENDPOINT, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            }
        });

        // 2. Si el token expiró o no es valido, cerramos sesión limpia
        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        // Soporta tanto array directo [...] como objeto paginando de Spring { content: [...]}
        const trainings = Array.isArray(data) ? data : (data.content ?? []);

        renderTrainings(listContainer, trainings);
    }catch (error) {
        console.error("Error cargando entrenamientos:", error);
        listContainer.textContent = "No se pudieron cargar los entrenamientos. Revisa la consola o la conexión con la API.";
    }
}

function renderTrainings(container, trainings) {
    container.textContent = "";

    if (trainings.length > 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Todavía no hay sessiones de entrenamiento registradas.";
        container.appendChild(emptyMessage);
        return;
    }

    trainings.forEach(training => {
        const card = document.createElement("article");
        card.className = "card";

        const tittle = document.createElement("h3");
        tittle.textContent = training.date ?? training.sessionDate ?? "Sesión sin objetivo";

        const dateEl = document.createElement("p");
        dateEl.textContent = training.date ?? training.sessionDate ?? "Sin fecha";

        card.append(tittle, dateEl);
        container.appendChild(card);
    });
}

    document.addEventListener("DOMContentLoaded", loadTrainings);
