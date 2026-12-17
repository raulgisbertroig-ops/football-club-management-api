const PROFILE_ENDPOINT = `${API_BASE_URL}/api/profile`;
const ACHIEVEMENTS_ENDPOINT = `${API_BASE_URL}/api/profile/achievements`;
const PASSWORD_ENDPOINT = `${API_BASE_URL}/api/profile/password`;
const TEAMS_ENDPOINT = `${API_BASE_URL}/api/teams`;

const DEFAULT_AVATAR =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
            <rect width="100" height="100" rx="50" fill="#cdece0"/>
            <circle cx="50" cy="38" r="18" fill="#7fd4b3"/>
            <path d="M22 86c4-16 16-24 28-24s24 8 28 24" fill="#7fd4b3"/>
        </svg>`
    );

let currentPhotoUrl = null;

function updateAvatarUI(photoUrl) {
    const avatarPreview = document.getElementById("avatar-preview");
    const avatarUpload = document.getElementById("avatar-upload");

    if (avatarPreview) {
        avatarPreview.src = photoUrl || DEFAULT_AVATAR;
    }
    if (avatarUpload) {
        avatarUpload.classList.toggle("has-photo", Boolean(photoUrl));
    }
}

function authHeaders(withJson = true) {
    const headers = {
        "Authorization": `Bearer ${getToken()}`,
    };
    if (withJson) {
        headers["Content-Type"] = "application/json";
    }
    return headers;
}

function handleUnauthorized(response) {
    if (response.status === 401 || response.status === 403) {
        logout();
        return true;
    }
    return false;
}

function resizeImageToBase64(file, maxSize = 300) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("No se pudo leer el archivo de imagen."));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error("El archivo seleccionado no es una imagen válida."));
            img.onload = () => {
                const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
                const width = Math.round(img.width * scale);
                const height = Math.round(img.height * scale);

                const canvas = document.createElement("canvas");
                canvas.width = width;
                canvas.height = height;
                canvas.getContext("2d").drawImage(img, 0, 0, width, height);

                resolve(canvas.toDataURL("image/jpeg", 0.8));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

async function loadTeams() {
    const teamSelect = document.getElementById("teamId");
    if (!teamSelect) return;

    teamSelect.textContent = "";
    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Sin equipo asignado";
    teamSelect.appendChild(defaultOption);

    try {
        const response = await fetch(TEAMS_ENDPOINT, {
            method: "GET",
            headers: authHeaders(false),
        });

        if (handleUnauthorized(response) || !response.ok) return;

        const data = await response.json();
        const teams = Array.isArray(data) ? data : (data.content ?? []);

        teams.forEach((team) => {
            const option = document.createElement("option");
            option.value = team.id;
            option.textContent = team.name;
            teamSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Error cargando equipos:", error);
    }
}

function updateAvatarUI(photoUrl) {
    const avatarPreview = document.getElementById("avatar-preview");
    const avatarUpload = document.getElementById("avatar-upload");

    if (avatarPreview) {
        avatarPreview.src = photoUrl || DEFAULT_AVATAR;
    }
    if (avatarUpload) {
        avatarUpload.classList.toggle("has-photo", Boolean(photoUrl));
    }
}

async function loadProfile() {
    const feedback = document.getElementById("profile-feedback");
    const nameEl = document.getElementById("profile-display-name");

    updateAvatarUI(null);

    try {
        const response = await fetch(PROFILE_ENDPOINT, {
            method: "GET",
            headers: authHeaders(false),
        });

        if (handleUnauthorized(response)) return;
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        const data = await response.json();

        document.getElementById("firstName").value = data.firstName ?? "";
        document.getElementById("lastName").value = data.lastName ?? "";
        document.getElementById("birthDate").value = data.birthDate ?? "";
        document.getElementById("email").value = data.email ?? "";
        document.getElementById("city").value = data.city ?? "";
        document.getElementById("teamId").value = data.teamId ?? "";
        document.getElementById("licenseLevel").value = data.licenseLevel ?? "";
        document.getElementById("preferredFormation").value = data.preferredFormation ?? "";
        document.getElementById("bio").value = data.bio ?? "";

        currentPhotoUrl = data.photoUrl || null;
        updateAvatarUI(currentPhotoUrl);

        if (nameEl) {
            const fullName = [data.firstName, data.lastName].filter(Boolean).join(" ");
            nameEl.textContent = fullName || data.username || "Tu foto de perfil";
        }
    } catch (error) {
        console.error("Error cargando el perfil:", error);
        if (feedback) {
            feedback.textContent = "No se pudieron cargar los datos del perfil.";
        }
    }
}

async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    const feedback = document.getElementById("profile-feedback");

    if (!file) return;

    try {
        const base64Photo = await resizeImageToBase64(file, 300);
        currentPhotoUrl = base64Photo;
        updateAvatarUI(base64Photo);

        if (feedback) {
            feedback.textContent = "Foto cargada. Pulsa «Guardar perfil» para conservar el cambio.";
        }
    } catch (error) {
        console.error(error);
        if (feedback) {
            feedback.textContent = error.message;
        }
    }
}

async function saveProfile(event) {
    event.preventDefault();
    const feedback = document.getElementById("profile-feedback");
    const submitBtn = event.currentTarget.querySelector("button[type='submit']");

    const birthDateVal = document.getElementById("birthDate").value;
    const teamIdVal = document.getElementById("teamId").value;

    const payload = {
        firstName: document.getElementById("firstName").value.trim() || null,
        lastName: document.getElementById("lastName").value.trim() || null,
        birthDate: birthDateVal || null,
        email: document.getElementById("email").value.trim() || null,
        city: document.getElementById("city").value.trim() || null,
        teamId: teamIdVal ? Number(teamIdVal) : null,
        licenseLevel: document.getElementById("licenseLevel").value || null,
        preferredFormation: document.getElementById("preferredFormation").value.trim() || null,
        bio: document.getElementById("bio").value.trim() || null,
        photoUrl: currentPhotoUrl,
    };

    submitBtn.disabled = true;
    feedback.textContent = "Guardando perfil...";

    try {
        const response = await fetch(PROFILE_ENDPOINT, {
            method: "PUT",
            headers: authHeaders(true),
            body: JSON.stringify(payload),
        });

        if (handleUnauthorized(response)) return;
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        feedback.textContent = "Perfil guardado correctamente.";
    } catch (error) {
        console.error("Error guardando perfil:", error);
        feedback.textContent = "No se pudo guardar el perfil. Revisa los datos o la conexión.";
    } finally {
        submitBtn.disabled = false;
    }
}

function createAchievementCard(item) {
    const card = document.createElement("article");
    card.className = "card";

    const title = document.createElement("h3");
    title.textContent = `${item.season} — ${item.clubName}`;

    const categoryEl = document.createElement("p");
    categoryEl.textContent = item.finalRanking
        ? `${item.category} · Posición final: #${item.finalRanking}`
        : item.category;

    card.append(title, categoryEl);

    if (item.trophyWon) {
        const trophyEl = document.createElement("p");
        trophyEl.textContent = `Logro: ${item.trophyWon}`;
        card.appendChild(trophyEl);
    }

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-danger-soft";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", () => deleteAchievement(item.id));

    actions.appendChild(deleteBtn);
    card.appendChild(actions);

    return card;
}

function renderAchievements(list) {
    const container = document.getElementById("achievements-list");
    if (!container) return;

    container.textContent = "";

    if (list.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Todavía no has añadido equipos ni títulos a tu trayectoria.";
        container.appendChild(empty);
        return;
    }

    list.forEach((item) => container.appendChild(createAchievementCard(item)));
}

async function loadAchievements() {
    try {
        const response = await fetch(ACHIEVEMENTS_ENDPOINT, {
            method: "GET",
            headers: authHeaders(false),
        });

        if (handleUnauthorized(response)) return;
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        const data = await response.json();
        renderAchievements(Array.isArray(data) ? data : []);
    } catch (error) {
        console.error("Error cargando trayectoria:", error);
    }
}

async function addAchievement(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const feedback = document.getElementById("achievement-feedback");
    const submitBtn = form.querySelector("button[type='submit']");

    const rankingVal = document.getElementById("ach-ranking").value;

    const payload = {
        season: document.getElementById("ach-season").value.trim(),
        clubName: document.getElementById("ach-club").value.trim(),
        category: document.getElementById("ach-category").value.trim(),
        finalRanking: rankingVal ? Number(rankingVal) : null,
        trophyWon: document.getElementById("ach-trophy").value.trim() || null,
    };

    submitBtn.disabled = true;
    feedback.textContent = "Añadiendo a tu trayectoria...";

    try {
        const response = await fetch(ACHIEVEMENTS_ENDPOINT, {
            method: "POST",
            headers: authHeaders(true),
            body: JSON.stringify(payload),
        });

        if (handleUnauthorized(response)) return;
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        form.reset();
        feedback.textContent = "Registro añadido correctamente.";
        await loadAchievements();
    } catch (error) {
        console.error("Error añadiendo logro:", error);
        feedback.textContent = "No se pudo añadir el registro. Comprueba los campos obligatorios.";
    } finally {
        submitBtn.disabled = false;
    }
}

async function deleteAchievement(id) {
    if (!confirm("¿Eliminar este registro de tu trayectoria?")) return;

    try {
        const response = await fetch(`${ACHIEVEMENTS_ENDPOINT}/${id}`, {
            method: "DELETE",
            headers: authHeaders(false),
        });

        if (handleUnauthorized(response)) return;
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

        await loadAchievements();
    } catch (error) {
        console.error("Error eliminando logro:", error);
        alert("No se pudo eliminar el registro.");
    }
}

async function changePassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const feedback = document.getElementById("password-feedback");
    const submitBtn = form.querySelector("button[type='submit']");

    const payload = {
        currentPassword: document.getElementById("currentPassword").value,
        newPassword: document.getElementById("newPassword").value,
    };

    submitBtn.disabled = true;
    feedback.textContent = "Actualizando contraseña...";

    try {
        const response = await fetch(PASSWORD_ENDPOINT, {
            method: "PUT",
            headers: authHeaders(true),
            body: JSON.stringify(payload),
        });

        if (handleUnauthorized(response)) return;

        const text = await response.text();
        if (!response.ok) {
            throw new Error(text || `Error HTTP: ${response.status}`);
        }

        form.reset();
        feedback.textContent = "Contraseña actualizada correctamente.";
    } catch (error) {
        console.error("Error cambiando contraseña:", error);
        feedback.textContent = "No se pudo cambiar la contraseña. Comprueba que la contraseña actual es correcta.";
    } finally {
        submitBtn.disabled = false;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    protectRoute();

    await loadTeams();
    await Promise.all([loadProfile(), loadAchievements()]);

    document.getElementById("photo-file")?.addEventListener("change", handlePhotoChange);
    document.getElementById("profile-form")?.addEventListener("submit", saveProfile);
    document.getElementById("achievement-form")?.addEventListener("submit", addAchievement);
    document.getElementById("password-form")?.addEventListener("submit", changePassword);
});