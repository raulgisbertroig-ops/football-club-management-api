const TRAININGS_ENDPOINT = `${API_BASE_URL}/api/trainings`;
const AI_ENDPOINT = `${API_BASE_URL}/api/ai/suggest-objective`;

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
            },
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
    } catch (error) {
        console.error("Error cargando entrenamientos:", error);
        listContainer.textContent = "No se pudieron cargar los entrenamientos. Revisa la consola o la conexión con la API.";
    }
}

function createTrainingCard(training) {
    const card = document.createElement("article");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = training.objective ?? training.title ?? "Sesión sin objetivo";

    const dateEl = document.createElement("p");
    dateEl.textConent = training.date ?? training.sessionDate ?? "Sin fecha";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const openLink = document.createElement("a");
    openLink.href = `training-detail.html?id=${training.id}`;
    openLink.className = "btn btn-card";
    openLink.textContent = "Abrir ficha";

    const deleteBtn = document.createElement("Button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", () => deleteTraining(training.id));

actions.append(openLink, deleteBtn);
card.append(title, dateEl, actions);

return card;

}

function renderTrainings(container, trainings) {
    container.textContent = "";

    if (trainings.lenght === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Todavía no hay sesiones de entrenamiento registradas.";
        container.append(emptyMessage);
        return;
    }
    trainings.forEach((training) => {
        container.appendChild(createTrainingCard(training));
    });
}

async function createTraining(event) {
    event.preventDefault();

    const token = getToken();
    const form = event.currentTarget;
    const submitBtn = document.getElementById("submit-btn");
    const feedback = document.getElementById("form-feedback");

    const rawDate = document.getElementById("date").value;
    const formattedDate = rawDate.length === 16 ? `${rawDate}:00` : rawDate;

    const payload = {
        objective: document.getElementById("objective").value.trim(),
        date: formattedDate,
        durationMinutes: Number(document.getElementById("durationMinutes").value),
        teamId: Number(document.getElementById("teamId").value),
    };

    submitBtn.disabled = true;
    feedback.textContent = "Guardando sesión...";

    try {
        const response = await fetch(TRAININGS_ENDPOINT, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        form.reset();
        feedback.textContent = "Sesión guardada correctamente";
        await loadTrainings();
    } catch (error) {
        console.error("Error creando entrenamiento:", error);
        feedback.textContent = "Error al guardar. Revisa los datos o que el ID de equipo exista.";
    } finally {
        submitBtn.disabled = false;
    }
}

async function deleteTraining(id) {
    const token = getToken();
    if (!confirm("¿Eliminar esta sesión de entrenamiento?")) {
        return;
    }

    try {
        const response = await fetch(`${TRAININGS_ENDPOINT}/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${token}`,
            },
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        await loadTrainings();
    } catch (error) {
        console.error("Error eliminando entrenamiento:", error);
        alert("No se pudo eliminar la sesión.");
    }
}

async function suggestObjectiveWithAI() {
    const token = getToken();
    const aiBtn = document.getElementById("ai-suggest-btn");
    const objectiveInput = document.getElementById("objective");
    const focusInput = document.getElementById("ai-focus");
    const durationInput = document.getElementById("durationMinutes");
    const feedback = document.getElementById("form-feedback");

    const payload = {
        durationMinutes: Number(durationInput.value) || 90,
        focus: focusInput.value.trim(),
    };

    aiBtn.disabled = true;
    aiBtn.textContent = "Generando con IA...";
    feedback.textContent = "Consultando a Google Gemini...";

    try {
        const response = await fetch(AI_ENDPOINT, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        objectiveInput.value = data.objective;
        feedback.textContent = "Objetivo generado por IA. Puedes editarlo o pulsar Guardar. ";
    } catch (error) {
        console.error("Error generado objetivo con IA:");
        feedback.textContent = "No se pudo generar el objetivo con IA. Revisa la consola o Render.";
    } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = "✨ Sugerir objetivo con IA";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadTrainings();

    const form = document.getElementById("trainings-form");
    if (form) {
        form.addEventListener("submit", createTraining);
    }

    const aiBtn = document.getElementById("ai-suggest-btn");
    if (aiBtn) {
        aiBtn.addEventListener("click", suggestObjectiveWithAI);
    }
});





