const TRAININGS_ENDPOINT = `${API_BASE_URL}/api/trainings`;
const AI_OBJECTIVE_ENDPOINT = `${API_BASE_URL}/api/ai/suggest-objective`;
const AI_TEMPLATE_ENDPOINT = `${API_BASE_URL}/api/ai/generate-template`;
const AI_CONTEXT_KEY = "dtfutbol_ai_context";

function saveAiContext() {
    const context = {
        modality: document.getElementById("ai-modality")?.value || "F11",
        ageGroup: document.getElementById("ai-age-group")?.value || "Senior (+18)",
        competitiveLevel: document.getElementById("ai-level")?.value || "AMATEUR",
        playersCount: document.getElementById("ai-players-count")?.value || "",
    };
    localStorage.setItem(AI_CONTEXT_KEY, JSON.stringify(context));
}

function loadAiContext() {
    const saved = localStorage.getItem(AI_CONTEXT_KEY);
    if (!saved) return;

    try {
        const context = JSON.parse(saved);
        if (context.modality) document.getElementById("ai-modality").value = context.modality;
        if (context.ageGroup) document.getElementById("ai-age-group").value = context.ageGroup;
        if (context.competitiveLevel) document.getElementById("ai-level").value = context.competitiveLevel;
        if (context.playersCount) document.getElementById("ai-players-count").value = context.playersCount;
    } catch (error) {
        console.warn("No se pudo leer el contexto IA guardado:", error);
    }
}

function buildAiPayload() {
    saveAiContext();
    const playersRaw = document.getElementById("ai-players-count")?.value;

    return {
        durationMinutes: Number(document.getElementById("durationMinutes")?.value) || 90,
        focus: document.getElementById("ai-focus")?.value.trim() || null,
        modality: document.getElementById("ai-modality")?.value || "F11",
        ageGroup: document.getElementById("ai-age-group")?.value || "Senior (+18)",
        competitiveLevel: document.getElementById("ai-level")?.value || "AMATEUR",
        playersCount: playersRaw ? Number(playersRaw) : null,
    };
}

async function loadTrainings() {
    protectRoute();

    const listContainer = document.getElementById("trainings-list");
    const token = getToken();
    if (!listContainer || !token) return;

    listContainer.textContent = "Cargando entrenamientos...";

    try {
        const response = await fetch(TRAININGS_ENDPOINT, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Error HTTP ${response.status}: ${errorBody}`);
        }

        const data = await response.json();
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
    title.textContent = training.objective ?? "Sesión sin objetivo";

    const dateEl = document.createElement("p");
    dateEl.textContent = training.date ?? "Sin fecha";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const openBtn = document.createElement("button");
    openBtn.type = "button";
    openBtn.className = "btn btn-card";
    openBtn.textContent = "Abrir ficha";
    openBtn.addEventListener("click", () => openTrainingModal(training));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", () => deleteTraining(training.id));

    actions.append(openBtn, deleteBtn);
    card.append(title, dateEl, actions);

    return card;
}

function renderTrainings(container, trainings) {
    container.textContent = "";

    if (trainings.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "Todavía no hay sesiones de entrenamiento registradas.";
        container.appendChild(emptyMessage);
        return;
    }

    trainings.forEach((training) => {
        container.appendChild(createTrainingCard(training));
    });
}

function openTrainingModal(training) {
    const modal = document.getElementById("training-detail-modal");
    if (!modal) return;

    document.getElementById("modal-objective").textContent = training.objective || "Sin objetivo";
    document.getElementById("modal-meta").textContent =
        `Fecha: ${training.date || "-"} | Duración: ${training.durationMinutes || "-"} min | Equipo: ${training.teamName || "-"}`;
    document.getElementById("modal-warmUp").textContent = training.warmUp || "Sin detalles registrados.";
    document.getElementById("modal-mainPart").textContent = training.mainPart || "Sin detalles registrados.";
    document.getElementById("modal-coolDown").textContent = training.coolDown || "Sin detalles registrados.";
    document.getElementById("modal-equipment").textContent = training.equipment || "Sin material especificado.";
    document.getElementById("modal-coachingPoints").textContent = training.coachingPoints || "Sin consignas registradas.";

    modal.showModal();
}

async function createTraining(event) {
    event.preventDefault();

    const token = getToken();
    const form = event.currentTarget;
    const submitBtn = document.getElementById("submit-btn");
    const feedback = document.getElementById("form-feedback");

    const rawDate = document.getElementById("date").value;
    const formattedDate = rawDate.includes("T") ? rawDate.split("T")[0] : rawDate;

    const payload = {
        objective: document.getElementById("objective").value.trim(),
        date: formattedDate,
        durationMinutes: Number(document.getElementById("durationMinutes").value),
        teamId: Number(document.getElementById("teamId").value),
        warmUp: document.getElementById("warmUp")?.value.trim() || null,
        mainPart: document.getElementById("mainPart")?.value.trim() || null,
        coolDown: document.getElementById("coolDown")?.value.trim() || null,
        equipment: document.getElementById("equipment")?.value.trim() || null,
        coachingPoints: document.getElementById("coachingPoints")?.value.trim() || null,
    };

    if (submitBtn) submitBtn.disabled = true;
    if (feedback) feedback.textContent = "Guardando sesión...";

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
            const errorBody = await response.text();
            throw new Error(`Error HTTP ${response.status}: ${errorBody}`);
        }

        form.reset();
        loadAiContext();
        if (feedback) feedback.textContent = "Sesión guardada correctamente.";
        await loadTrainings();
    } catch (error) {
        console.error("Error creando entrenamiento:", error);
        if (feedback) feedback.textContent = "Error al guardar. Revisa los datos o que el ID de equipo exista.";
    } finally {
        if (submitBtn) submitBtn.disabled = false;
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
            const errorBody = await response.text();
            throw new Error(`Error HTTP ${response.status}: ${errorBody}`);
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
    const feedback = document.getElementById("form-feedback");

    aiBtn.disabled = true;
    aiBtn.textContent = "Generando con IA...";
    if (feedback) feedback.textContent = "Consultando a Google Gemini...";

    try {
        const response = await fetch(AI_OBJECTIVE_ENDPOINT, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(buildAiPayload()),
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Error HTTP ${response.status}: ${errorBody}`);
        }

        const data = await response.json();
        objectiveInput.value = data.objective || "";
        if (feedback) feedback.textContent = "Objetivo generado por IA. Puedes editarlo o pulsar Guardar.";
    } catch (error) {
        console.error("Error generando objetivo con IA:", error);
        if (feedback) feedback.textContent = "No se pudo generar el objetivo con IA. Revisa la consola o Render.";
    } finally {
        aiBtn.disabled = false;
        aiBtn.textContent = "✨ Sugerir objetivo con IA";
    }
}

async function generateTemplateWithAI() {
    const token = getToken();
    const templateBtn = document.getElementById("ai-template-btn");
    const feedback = document.getElementById("form-feedback");

    templateBtn.disabled = true;
    templateBtn.textContent = "Generando ficha técnica...";
    if (feedback) feedback.textContent = "Diseñando sesión completa con Google Gemini...";

    try {
        const response = await fetch(AI_TEMPLATE_ENDPOINT, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(buildAiPayload()),
        });

        if (response.status === 401 || response.status === 403) {
            logout();
            return;
        }

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`Error HTTP ${response.status}: ${errorBody}`);
        }

        const template = await response.json();
        document.getElementById("objective").value = template.objective || "";
        document.getElementById("warmUp").value = template.warmUp || "";
        document.getElementById("mainPart").value = template.mainPart || "";
        document.getElementById("coolDown").value = template.coolDown || "";
        document.getElementById("equipment").value = template.equipment || "";
        document.getElementById("coachingPoints").value = template.coachingPoints || "";

        if (feedback) feedback.textContent = "Plantilla generada con IA. Revísala y pulsa Guardar.";
    } catch (error) {
        console.error("Error generando plantilla con IA:", error);
        if (feedback) feedback.textContent = "No se pudo generar la plantilla técnica. Revisa la consola o Render.";
    } finally {
        templateBtn.disabled = false;
        templateBtn.textContent = "✨ Generar plantilla técnica con IA";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadAiContext();
    loadTrainings();

    const form = document.getElementById("trainings-form");
    if (form) form.addEventListener("submit", createTraining);

    const aiBtn = document.getElementById("ai-suggest-btn");
    if (aiBtn) aiBtn.addEventListener("click", suggestObjectiveWithAI);

    const templateBtn = document.getElementById("ai-template-btn");
    if (templateBtn) templateBtn.addEventListener("click", generateTemplateWithAI);

    const closeModalBtn = document.getElementById("close-modal-btn");
    const printModalBtn = document.getElementById("print-modal-btn");
    const modal = document.getElementById("training-detail-modal");
    if (closeModalBtn && modal) {
        closeModalBtn.addEventListener("click", () => modal.close());
    }

    if (printModalBtn) {
        printModalBtn.addEventListener("click", () => window.print());
    }

    if (modal) {
        modal.addEventListener("click", (event) => {
            if (event.target === modal) modal.close();
        });
    }
});
