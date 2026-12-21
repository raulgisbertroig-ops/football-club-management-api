(() => {
    const NAV_ITEMS = [
        {
            href: "index.html",
            label: "Inicio",
            match: ["index.html", "register.html"],
            icon: `<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>`
        },
        {
            href: "profile.html",
            label: "Mi Perfil",
            match: ["profile.html"],
            icon: `<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/>`
        },
        {
            href: "teams.html",
            label: "Equipos",
            match: ["teams.html"],
            icon: `<path d="M12 3l8 3.5v5.5c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6.5L12 3z"/>`
        },
        {
            href: "players.html",
            label: "Plantilla",
            match: ["players.html"],
            icon: `<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.8-3 3-4.6 6-4.6s5.2 1.6 6 4.6"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14.2c1.8.4 3 1.8 3.5 3.8"/>`
        },
        {
            href: "trainings.html",
            label: "Entrenamientos",
            match: ["trainings.html", "training-detail.html"],
            icon: `<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8M8 13h8M8 17h5"/>`
        },
        {
            href: "competition.html",
            label: "Liga",
            match: ["competition.html"],
            icon: `<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>`
        },
        {
            href: "board.html",
            label: "Pizarra",
            match: ["board.html"],
            icon: `<rect x="3" y="5" width="18" height="14" rx="2"/><line x1="12" y1="5" x2="12" y2="19"/><circle cx="12" cy="12" r="2.6"/>`
        }
    ];

    function injectNavVisibilityStyles() {
        if (document.getElementById("dtf-nav-patch")) return;

        const style = document.createElement("style");
        style.id = "dtf-nav-patch";
        style.textContent = `
            .dtf-sidebar {
                height: 100vh;
                height: 100dvh;
                box-sizing: border-box;
            }
            .dtf-sidebar-nav {
                flex: 1 1 auto;
                min-height: 0;
                overflow-y: auto;
                gap: 4px;
            }
            .dtf-sidebar a.dtf-nav-link {
                padding: 9px 13px;
            }
            .dtf-sidebar-foot {
                flex-shrink: 0;
            }
            .dtf-sidebar a.dtf-logout-link {
                background: rgba(244, 214, 220, 0.35);
                border: 1px solid rgba(154, 52, 72, 0.16);
                color: #9a3448;
            }
            .dtf-sidebar a.dtf-logout-link:hover {
                background: rgba(244, 214, 220, 0.72);
                color: #7f1d32;
            }
            .dtf-mobile-bar button.dtf-mobile-logout {
                width: auto;
                min-width: 0;
                height: 36px;
                min-height: 36px;
                margin: 0;
                padding: 0 12px;
                border-radius: 10px;
                border: 1px solid rgba(154, 52, 72, 0.22);
                background: rgba(244, 214, 220, 0.45);
                color: #9a3448;
                font-size: 0.8rem;
                font-weight: 700;
                box-shadow: none;
                display: inline-flex;
                align-items: center;
                gap: 5px;
                cursor: pointer;
            }
            .dtf-mobile-bar button.dtf-mobile-logout:hover {
                background: rgba(244, 214, 220, 0.78);
                transform: none;
                box-shadow: none;
            }
        `;
        document.head.appendChild(style);
    }

    function injectAmbientBackground() {
        if (document.querySelector(".dtf-ambient")) return;

        const bg = document.createElement("div");
        bg.className = "dtf-ambient";
        bg.setAttribute("aria-hidden", "true");

        bg.innerHTML = `
            <svg class="dtf-pitch-lines" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice" fill="none">
                <rect x="40" y="40" width="1120" height="640" rx="28" stroke="currentColor" stroke-width="2"/>
                <line x1="600" y1="40" x2="600" y2="680" stroke="currentColor" stroke-width="1.8"/>
                <circle cx="600" cy="360" r="95" stroke="currentColor" stroke-width="1.8"/>
                <circle cx="600" cy="360" r="6" fill="currentColor"/>
                <rect x="40" y="190" width="150" height="340" rx="8" stroke="currentColor" stroke-width="1.8"/>
                <rect x="1010" y="190" width="150" height="340" rx="8" stroke="currentColor" stroke-width="1.8"/>
            </svg>

            <div class="dtf-ball-wrap">
                <svg class="dtf-floating-ball" viewBox="0 0 120 120" fill="none">
                    <defs>
                        <radialGradient id="dtfBallGlass" cx="35%" cy="30%" r="70%">
                            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.96"/>
                            <stop offset="52%" stop-color="#e8f5ef" stop-opacity="0.92"/>
                            <stop offset="85%" stop-color="#dce0f4" stop-opacity="0.9"/>
                            <stop offset="100%" stop-color="#f1d7de" stop-opacity="0.9"/>
                        </radialGradient>
                    </defs>
                    <circle cx="60" cy="60" r="52" fill="url(#dtfBallGlass)" stroke="rgba(127, 212, 179, 0.55)" stroke-width="2"/>
                    <polygon points="60,40 78,53 71,74 49,74 42,53" fill="rgba(15, 56, 41, 0.14)" stroke="rgba(15, 56, 41, 0.32)" stroke-width="2" stroke-linejoin="round"/>
                    <path d="M60 40V11M78 53l28-9M71 74l19 25M49 74L30 99M42 53L14 44" stroke="rgba(15, 56, 41, 0.24)" stroke-width="1.8" stroke-linecap="round"/>
                    <ellipse cx="44" cy="34" rx="14" ry="7" transform="rotate(-24 44 34)" fill="rgba(255,255,255,0.72)"/>
                </svg>
                <div class="dtf-ball-shadow"></div>
            </div>
        `;

        document.body.prepend(bg);
    }

    function performLogout(e) {
        if (e) e.preventDefault();
        if (typeof logout === "function") {
            logout();
        } else {
            localStorage.removeItem("dtfutbol_jwt");
            window.location.href = "index.html";
        }
    }

    function buildSidebarLayout() {
        const oldHeader = document.querySelector("header.nav, header.navbar");
        if (!oldHeader) return;

        injectNavVisibilityStyles();

        const currentFile = (window.location.pathname.split("/").pop() || "profile.html").toLowerCase();

        const mobileBar = document.createElement("header");
        mobileBar.className = "dtf-mobile-bar";
        mobileBar.innerHTML = `
            <button type="button" class="dtf-icon-btn" id="dtf-menu-btn" aria-label="Abrir menú" aria-expanded="false" aria-controls="dtf-sidebar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
                    <line x1="4" y1="7" x2="20" y2="7"/>
                    <line x1="4" y1="12" x2="20" y2="12"/>
                    <line x1="4" y1="17" x2="20" y2="17"/>
                </svg>
            </button>
            <a class="dtf-mobile-brand" href="profile.html">
                <span class="dtf-brand-dot" aria-hidden="true"></span>
                <strong>DTFutbol</strong>
            </a>
            <button type="button" class="dtf-mobile-logout" data-logout aria-label="Cerrar sesión">
                Salir
            </button>
        `;

        const backdrop = document.createElement("div");
        backdrop.className = "dtf-backdrop";
        backdrop.id = "dtf-backdrop";

        const sidebar = document.createElement("aside");
        sidebar.className = "dtf-sidebar";
        sidebar.id = "dtf-sidebar";
        sidebar.setAttribute("aria-label", "Navegación principal");

        const linksHtml = NAV_ITEMS.map((item) => {
            const isActive = item.match.includes(currentFile);
            return `
                <a href="${item.href}" class="dtf-nav-link${isActive ? " is-active" : ""}"${isActive ? ' aria-current="page"' : ""}>
                    <svg class="dtf-nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        ${item.icon}
                    </svg>
                    <span>${item.label}</span>
                </a>
            `;
        }).join("");

        sidebar.innerHTML = `
            <div class="dtf-sidebar-head">
                <a href="profile.html" class="dtf-brand">
                    <span class="dtf-brand-mark" aria-hidden="true">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="2.5" y="5" width="19" height="14" rx="2.5"/>
                            <line x1="12" y1="5" x2="12" y2="19"/>
                            <circle cx="12" cy="12" r="2.6"/>
                        </svg>
                    </span>
                    <span class="dtf-brand-text">
                        <strong>DTFutbol</strong>
                        <small>Área Técnica</small>
                    </span>
                </a>
                <button type="button" class="dtf-icon-btn dtf-close-btn" id="dtf-close-btn" aria-label="Cerrar menú">×</button>
            </div>

            <nav class="dtf-sidebar-nav">
                ${linksHtml}
            </nav>

            <div class="dtf-sidebar-foot">
                <a href="index.html" id="logout-link" data-logout class="dtf-nav-link dtf-logout-link">
                    <svg class="dtf-nav-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16 17 21 12 16 7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                    <span>Salir</span>
                </a>
            </div>
        `;

        oldHeader.replaceWith(mobileBar);
        document.body.prepend(backdrop, sidebar);
        document.body.classList.add("has-dtf-sidebar");

        const menuBtn = document.getElementById("dtf-menu-btn");
        const closeBtn = document.getElementById("dtf-close-btn");

        const setOpen = (open) => {
            sidebar.classList.toggle("is-open", open);
            backdrop.classList.toggle("is-open", open);
            document.body.classList.toggle("dtf-nav-open", open);
            menuBtn.setAttribute("aria-expanded", String(open));
        };

        menuBtn.addEventListener("click", () => setOpen(!sidebar.classList.contains("is-open")));
        closeBtn.addEventListener("click", () => setOpen(false));
        backdrop.addEventListener("click", () => setOpen(false));

        sidebar.querySelectorAll("a.dtf-nav-link").forEach((link) => {
            link.addEventListener("click", () => setOpen(false));
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") setOpen(false);
        });

        document.querySelectorAll("#logout-link, [data-logout]").forEach((el) => {
            el.addEventListener("click", performLogout);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        injectAmbientBackground();
        buildSidebarLayout();
    });
})();