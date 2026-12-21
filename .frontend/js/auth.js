const API_BASE_URL = "https://footballclubmanagement-api-latest.onrender.com";
const TOKEN_KEY = "dtfutbol_jwt";
const HOME_PAGE = "profile.html";

function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

function logout() {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = "index.html";
}

function protectRoute() {
    if (!getToken()) {
        window.location.href = "index.html";
    }
}

function setAuthTab(target) {
    const isLogin = target === "login";
    const tabs = document.querySelectorAll("[data-auth-tab]");
    const loginFormEl = document.getElementById("login-form");
    const registerFormEl = document.getElementById("register-form");

    tabs.forEach((btn) => {
        const active = btn.dataset.authTab === target;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
    });

    if (loginFormEl) loginFormEl.classList.toggle("is-hidden", !isLogin);
    if (registerFormEl) registerFormEl.classList.toggle("is-hidden", isLogin);
}

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
        const feedback = document.getElementById("login-feedback");
        const submitBtn = loginForm.querySelector("button[type='submit']");

        if (feedback) {
            feedback.className = "auth-feedback";
            feedback.textContent = "Iniciando sesión...";
        }
        if (submitBtn) submitBtn.disabled = true;

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            const token = data.token || data.accessToken;
            if (!token) {
                throw new Error("Token no encontrado en la respuesta");
            }

            saveToken(token);
            window.location.href = HOME_PAGE;
        } catch (error) {
            console.error(error);
            const msg = "Credenciales incorrectas o error de conexión con el servidor.";
            if (feedback) {
                feedback.className = "auth-feedback is-err";
                feedback.textContent = msg;
            } else {
                alert(msg);
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

const registerForm = document.getElementById("register-form");
if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const username = document.getElementById("reg-username").value.trim();
        const password = document.getElementById("reg-password").value;
        const feedback = document.getElementById("form-feedback");
        const submitBtn = registerForm.querySelector("button[type='submit']");

        if (feedback) {
            feedback.className = "auth-feedback";
            feedback.textContent = "Creando cuenta...";
        }
        if (submitBtn) submitBtn.disabled = true;

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            const message = await response.text();
            if (!response.ok) {
                throw new Error(message || `Error HTTP: ${response.status}`);
            }

            registerForm.reset();
            setAuthTab("login");

            const loginUser = document.getElementById("username");
            const loginFeedback = document.getElementById("login-feedback");
            if (loginUser) loginUser.value = username;
            if (loginFeedback) {
                loginFeedback.className = "auth-feedback is-ok";
                loginFeedback.textContent = "Cuenta creada correctamente. Ya puedes iniciar sesión.";
            }
        } catch (error) {
            console.error(error);
            if (feedback) {
                feedback.className = "auth-feedback is-err";
                feedback.textContent = error.message || "No se pudo crear la cuenta.";
            } else {
                alert(error.message);
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("#logout-link, [data-logout]").forEach((el) => {
        el.addEventListener("click", (event) => {
            event.preventDefault();
            logout();
        });
    });

    // En index.html siempre mostramos el acceso; si hay sesión activa, avisamos con enlace a Mi Perfil
    const sessionBanner = document.getElementById("session-banner");
    if (sessionBanner && getToken()) {
        sessionBanner.classList.remove("is-hidden");
    }

    const authTabs = document.querySelectorAll("[data-auth-tab]");
    if (authTabs.length > 0) {
        authTabs.forEach((tab) => {
            tab.addEventListener("click", () => setAuthTab(tab.dataset.authTab));
        });

        const initialTab = new URLSearchParams(window.location.search).get("tab");
        if (initialTab === "register") {
            setAuthTab("register");
        }
    }
});