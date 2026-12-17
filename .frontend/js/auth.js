const API_BASE_URL = "https://footballclubmanagement-api-latest.onrender.com";
const TOKEN_KEY = "dtfutbol_jwt"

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

const loginForm = document.getElementById("login-form");
if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({username, password}),
            });

            if (!response.ok) {
                throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            const token = data.token || data.accessToken;
            if (!token) {
                throw new Error("Token no encontrado en la respuesta");
            }
            saveToken(token);
            window.location.href = "dashboard.html";
        } catch (error) {
            console.error(error);
            alert("Credenciales incorrectas o error de conexión con el servidor.");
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

        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({username, password}), // Add email here once supported by backend
            });

            const message = await response.text();

            if (!response.ok) {
                throw new Error(message || `Error HTTP: ${response.status}`);
            }

            if (feedback) {
                feedback.textContent = "Cuenta creada correctamente. Redirigiendo al login...";
            }
            window.location.href = "index.html";
        } catch (error) {
            console.error(error);
            if (feedback) {
                feedback.textContent = error.message;
            } else {
                alert(error.message);
            }
        }
    })

}

document.addEventListener("DOMContentLoaded", () => {
    const logoutLink = document.getElementById("logout-link");
    if (logoutLink) {
        logoutLink.addEventListener("click", (event) => {
            event.preventDefault();
            logout();
        });
    }

    const loginFormEl= document.getElementById("login-form");
    if (loginFormEl && getToken()) {
        window.location.href = "dashboard.html";
        return;
    }

    const authTabs = document.querySelectorAll("[data-auth-tabs]");
    const registerFormEl = document.getElementById("register-form");

    if (authTabs.length > 0 && loginFormEl && registerFormEl) {
        authTabs.forEach((tab) => {
            tab.addEventListener("click", () => {
            const target = tab.dataset.authTab;
            const isLogin = target === "login";

            authTabs.forEach((btn) => {
                const active = btn === tab;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-selected", String(active));
            });

            loginFormEl.classList.toggle("is-hidden", !isLogin);
            registerFormEl.classList.toggle("is-hidden", !isLogin);
            });
        });
    }
});

