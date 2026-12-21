if (typeof protectRoute === "function") {
    protectRoute();
}

const DRAFT_KEY = "dtfutbol_board_draft_v1";
const SYM = window.BoardSymbols;

const canvas = document.getElementById("tactical-board");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("board-status");

const W = canvas.width;
const H = canvas.height;

let mode = "F7";
let labelMode = "number";
let tool = "move";
let drawColor = "#ffe066";
let homeColor = "#1d4ed8";
let awayColor = "#dc2626";
let showGrid = false;
let snapToGrid = false;

let items = [];
let lines = [];
let selectedRef = null; // { group: "item"|"line", id }
let dragState = null;
let activeLine = null;
let history = [];
let idCounter = 1;
let dropOffsetStep = 0;

const nextId = () => `obj_${idCounter++}`;
const snap = (v) => (snapToGrid ? Math.round(v / 20) * 20 : v);
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function snapshot() {
    history.push(JSON.stringify({ items, lines }));
    if (history.length > 25) history.shift();
}

function setStatus(msg) {
    if (statusEl) statusEl.textContent = msg;
}

function buildFormationTokens(targetMode) {
    const out = [];
    if (targetMode === "F11") {
        const home = [
            [1, 95, 360, true],
            [2, 235, 130], [3, 235, 285], [4, 235, 435], [5, 235, 590],
            [6, 395, 200], [8, 395, 360], [10, 395, 520],
            [7, 535, 170], [9, 535, 360], [11, 535, 550]
        ];
        const away = [
            [1, 1105, 360, true],
            [2, 965, 130], [3, 965, 285], [4, 965, 435], [5, 965, 590],
            [6, 805, 200], [8, 805, 360], [10, 805, 520],
            [7, 665, 170], [9, 665, 360], [11, 665, 550]
        ];
        home.forEach(([num, x, y, gk]) => out.push({ id: nextId(), kind: "token", subType: "player", side: "home", num, name: "", x, y, r: 19, gk: Boolean(gk) }));
        away.forEach(([num, x, y, gk]) => out.push({ id: nextId(), kind: "token", subType: "player", side: "away", num, name: "", x, y, r: 19, gk: Boolean(gk) }));
        return out;
    }

    if (targetMode === "HALF") {
        const home = [
            [1, 600, 622, true],
            [2, 410, 520], [3, 790, 520],
            [4, 260, 370], [5, 600, 410], [6, 940, 370],
            [7, 600, 260]
        ];
        const away = [
            [2, 340, 200], [3, 510, 170], [4, 690, 170], [5, 860, 200],
            [6, 460, 300], [8, 740, 300], [9, 600, 125]
        ];
        home.forEach(([num, x, y, gk]) => out.push({ id: nextId(), kind: "token", subType: "player", side: "home", num, name: "", x, y, r: 22, gk: Boolean(gk) }));
        away.forEach(([num, x, y, gk]) => out.push({ id: nextId(), kind: "token", subType: "player", side: "away", num, name: "", x, y, r: 22, gk: Boolean(gk) }));
        return out;
    }

    // F7 por defecto
    const homeF7 = [
        [1, 100, 360, true],
        [2, 250, 225], [3, 250, 495],
        [4, 425, 160], [5, 425, 360], [6, 425, 560],
        [7, 540, 360]
    ];
    const awayF7 = [
        [1, 1100, 360, true],
        [2, 950, 225], [3, 950, 495],
        [4, 775, 160], [5, 775, 360], [6, 775, 560],
        [7, 660, 360]
    ];
    homeF7.forEach(([num, x, y, gk]) => out.push({ id: nextId(), kind: "token", subType: "player", side: "home", num, name: "", x, y, r: 22, gk: Boolean(gk) }));
    awayF7.forEach(([num, x, y, gk]) => out.push({ id: nextId(), kind: "token", subType: "player", side: "away", num, name: "", x, y, r: 22, gk: Boolean(gk) }));
    return out;
}

function resetAll(targetMode = mode) {
    mode = targetMode;
    items = [
        ...buildFormationTokens(mode),
        { id: nextId(), kind: "token", subType: "ball", x: W / 2, y: mode === "HALF" ? 330 : H / 2, r: 12 }
    ];
    lines = [];
    selectedRef = null;
    activeLine = null;
    history = [];
    render();
}

function switchMode(newMode) {
    if (newMode === mode) return;
    snapshot();
    mode = newMode;
    const keepEquip = items.filter((it) => it.kind === "equip");
    const ball = items.find((it) => it.subType === "ball") || { id: nextId(), kind: "token", subType: "ball", x: W / 2, y: H / 2, r: 12 };
    ball.x = W / 2;
    ball.y = mode === "HALF" ? 330 : H / 2;
    items = [...buildFormationTokens(mode), ...keepEquip, ball];
    selectedRef = null;
    updateActiveButtons();
    render();
    setStatus(`Campo cambiado a ${mode === "F7" ? "Fútbol 7" : (mode === "F11" ? "Fútbol 11" : "Medio campo")}.`);
}

function render(hideSelection = false) {
    SYM.drawPitch(ctx, W, H, mode, showGrid);

    lines.forEach((line) => {
        const isSel = !hideSelection && selectedRef?.group === "line" && selectedRef.id === line.id;
        SYM.drawTacticalLine(ctx, line, isSel);
    });
    if (activeLine) {
        SYM.drawTacticalLine(ctx, activeLine, false);
    }

    items.forEach((item) => {
        const isSel = !hideSelection && selectedRef?.group === "item" && selectedRef.id === item.id;
        if (item.kind === "equip") {
            SYM.drawEquipment(ctx, item, isSel);
        } else {
            SYM.drawToken(ctx, item, labelMode, isSel, homeColor, awayColor);
        }
    });
}

function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (e.clientX - rect.left) * (W / rect.width),
        y: (e.clientY - rect.top) * (H / rect.height)
    };
}

function pointToSegmentDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function findItemAt(pos) {
    for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        const hitR = it.kind === "equip"
            ? (it.subType === "ladder" ? 50 : (it.subType === "goal" ? 42 : 24))
            : (labelMode === "name" && it.subType !== "ball" ? 36 : it.r + 8);
        if (Math.hypot(pos.x - it.x, pos.y - it.y) <= hitR) {
            return it;
        }
    }
    return null;
}

function findLineAt(pos) {
    for (let i = lines.length - 1; i >= 0; i--) {
        const ln = lines[i];
        const tol = ln.subType === "attack" ? 20 : 12;
        if (pointToSegmentDist(pos.x, pos.y, ln.from.x, ln.from.y, ln.to.x, ln.to.y) <= tol) {
            return ln;
        }
    }
    return null;
}

canvas.addEventListener("pointerdown", (e) => {
    const pos = getCanvasPos(e);
    canvas.setPointerCapture(e.pointerId);

    if (tool === "move") {
        // 1. Comprobar tiradores de la flecha seleccionada
        if (selectedRef?.group === "line") {
            const selLine = lines.find((l) => l.id === selectedRef.id);
            if (selLine) {
                if (Math.hypot(pos.x - selLine.from.x, pos.y - selLine.from.y) <= 16) {
                    snapshot();
                    dragState = { mode: "line-end", line: selLine, end: "from" };
                    return;
                }
                if (Math.hypot(pos.x - selLine.to.x, pos.y - selLine.to.y) <= 16) {
                    snapshot();
                    dragState = { mode: "line-end", line: selLine, end: "to" };
                    return;
                }
            }
        }

        // 2. Comprobar fichas o material
        const hitItem = findItemAt(pos);
        if (hitItem) {
            snapshot();
            selectedRef = { group: "item", id: hitItem.id };
            dragState = { mode: "item", item: hitItem, dx: pos.x - hitItem.x, dy: pos.y - hitItem.y };
            canvas.classList.add("dragging");
            render();
            return;
        }

        // 3. Comprobar flechas/líneas
        const hitLine = findLineAt(pos);
        if (hitLine) {
            snapshot();
            selectedRef = { group: "line", id: hitLine.id };
            dragState = {
                mode: "line-move",
                line: hitLine,
                startPos: pos,
                origFrom: { ...hitLine.from },
                origTo: { ...hitLine.to }
            };
            canvas.classList.add("dragging");
            render();
            return;
        }

        selectedRef = null;
        render();
        return;
    }

    // Modo dibujo de flecha/línea
    const startPt = { x: snap(clamp(pos.x, 18, W - 18)), y: snap(clamp(pos.y, 18, H - 18)) };
    activeLine = {
        id: nextId(),
        subType: tool,
        color: drawColor,
        from: startPt,
        to: { ...startPt },
        label: tool === "measure" ? "15 m" : ""
    };
    render();
});

canvas.addEventListener("pointermove", (e) => {
    const pos = getCanvasPos(e);

    if (dragState) {
        if (dragState.mode === "item") {
            dragState.item.x = snap(clamp(pos.x - dragState.dx, 20, W - 20));
            dragState.item.y = snap(clamp(pos.y - dragState.dy, 20, H - 20));
        } else if (dragState.mode === "line-end") {
            dragState.line[dragState.end] = {
                x: snap(clamp(pos.x, 16, W - 16)),
                y: snap(clamp(pos.y, 16, H - 16))
            };
        } else if (dragState.mode === "line-move") {
            const mx = pos.x - dragState.startPos.x;
            const my = pos.y - dragState.startPos.y;
            dragState.line.from = {
                x: snap(clamp(dragState.origFrom.x + mx, 16, W - 16)),
                y: snap(clamp(dragState.origFrom.y + my, 16, H - 16))
            };
            dragState.line.to = {
                x: snap(clamp(dragState.origTo.x + mx, 16, W - 16)),
                y: snap(clamp(dragState.origTo.y + my, 16, H - 16))
            };
        }
        render();
    } else if (activeLine) {
        activeLine.to = {
            x: snap(clamp(pos.x, 16, W - 16)),
            y: snap(clamp(pos.y, 16, H - 16))
        };
        render();
    }
});

function finishPointer() {
    if (activeLine) {
        const len = Math.hypot(activeLine.to.x - activeLine.from.x, activeLine.to.y - activeLine.from.y);
        if (len >= 22) {
            snapshot();
            if (activeLine.subType === "measure") {
                const custom = prompt("Texto de la cota de distancia (ej. 15 m, 35 m):", "15 m");
                if (custom !== null && custom.trim() !== "") activeLine.label = custom.trim();
            }
            lines.push(activeLine);
            selectedRef = { group: "line", id: activeLine.id };
        }
        activeLine = null;
    }
    dragState = null;
    canvas.classList.remove("dragging");
    render();
}

canvas.addEventListener("pointerup", finishPointer);
canvas.addEventListener("pointercancel", finishPointer);

canvas.addEventListener("dblclick", (e) => {
    const pos = getCanvasPos(e);
    const hitItem = findItemAt(pos);

    if (hitItem) {
        if (hitItem.kind === "token" && hitItem.subType === "player") {
            const newNum = prompt("Dorsal del jugador:", hitItem.num ?? "");
            if (newNum === null) return;
            const newName = prompt("Nombre del jugador (ej. Pol M.):", hitItem.name || "");
            if (newName === null) return;
            snapshot();
            hitItem.num = newNum.trim();
            hitItem.name = newName.trim();
            render();
            return;
        }
        if (hitItem.kind === "equip" && ["ladder", "hurdle", "goal"].includes(hitItem.subType)) {
            snapshot();
            hitItem.orient = hitItem.orient === "v" ? "h" : "v";
            render();
            setStatus("Elemento girado 90°.");
            return;
        }
    }

    const hitLine = findLineAt(pos);
    if (hitLine && hitLine.subType === "measure") {
        const newLabel = prompt("Nueva distancia:", hitLine.label || "15 m");
        if (newLabel !== null && newLabel.trim() !== "") {
            snapshot();
            hitLine.label = newLabel.trim();
            render();
        }
    }
});

function deleteSelected() {
    if (!selectedRef) return;
    snapshot();
    if (selectedRef.group === "item") {
        items = items.filter((it) => it.id !== selectedRef.id);
    } else {
        lines = lines.filter((ln) => ln.id !== selectedRef.id);
    }
    selectedRef = null;
    render();
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Delete" || e.key === "Backspace") {
        const tag = (e.target?.tagName || "").toUpperCase();
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (selectedRef) {
            e.preventDefault();
            deleteSelected();
        }
    }
});

function addCenteredItem(obj) {
    snapshot();
    const offset = (dropOffsetStep % 6) * 26 - 65;
    dropOffsetStep++;
    obj.x = clamp(W / 2 + offset, 60, W - 60);
    obj.y = clamp(H / 2 + ((dropOffsetStep % 3) - 1) * 28, 60, H - 60);
    items.push(obj);
    selectedRef = { group: "item", id: obj.id };
    tool = "move";
    updateActiveButtons();
    render();
}

function updateActiveButtons() {
    document.getElementById("mode-f7").classList.toggle("active", mode === "F7");
    document.getElementById("mode-f11").classList.toggle("active", mode === "F11");
    document.getElementById("mode-half").classList.toggle("active", mode === "HALF");

    document.getElementById("label-number").classList.toggle("active", labelMode === "number");
    document.getElementById("label-name").classList.toggle("active", labelMode === "name");
    document.getElementById("label-both").classList.toggle("active", labelMode === "both");

    document.querySelectorAll("[data-tool]").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tool === tool);
    });
    canvas.classList.toggle("drawing", tool !== "move");
}

function fillTeamColorSelects() {
    ["home-color", "away-color"].forEach((id) => {
        const sel = document.getElementById(id);
        sel.textContent = "";
        SYM.TEAM_COLORS.forEach((c) => {
            const opt = document.createElement("option");
            opt.value = c.hex;
            opt.textContent = c.label;
            sel.appendChild(opt);
        });
    });
    document.getElementById("home-color").value = homeColor;
    document.getElementById("away-color").value = awayColor;
}

async function fetchTeamsForBoard() {
    const sel = document.getElementById("team-select");
    const token = typeof getToken === "function" ? getToken() : null;
    if (!sel || !token || typeof API_BASE_URL === "undefined") {
        if (sel) sel.innerHTML = `<option value="">Sin sesión / API</option>`;
        return;
    }

    try {
        const resp = await fetch(`${API_BASE_URL}/api/teams`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const teams = await resp.json();

        sel.textContent = "";
        const emptyOpt = document.createElement("option");
        emptyOpt.value = "";
        emptyOpt.textContent = "Elige un equipo...";
        sel.appendChild(emptyOpt);

        (Array.isArray(teams) ? teams : []).forEach((t) => {
            const opt = document.createElement("option");
            opt.value = t.id;
            opt.textContent = t.name;
            sel.appendChild(opt);
        });
    } catch (err) {
        console.warn("No se pudieron cargar los equipos para la pizarra:", err);
        sel.innerHTML = `<option value="">API no disponible</option>`;
    }
}

async function loadTeamRoster(side) {
    const teamId = document.getElementById("team-select").value;
    if (!teamId) {
        setStatus("Elige primero un equipo del desplegable.");
        return;
    }
    const token = typeof getToken === "function" ? getToken() : null;
    if (!token || typeof API_BASE_URL === "undefined") return;

    setStatus("Cargando plantilla real desde el servidor...");
    try {
        const resp = await fetch(`${API_BASE_URL}/api/players/team/${teamId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const raw = await resp.json();

        // Excluye cuerpo técnico (dorsal nulo o posición Entrenador/Delegado) y bajas definitivas
        const squad = (Array.isArray(raw) ? raw : []).filter((p) => {
            const dorsal = p.shirtNumber ?? p.shirt_number ?? p.dorsal;
            const pos = String(p.position ?? "");
            const st = String(p.status ?? "").toUpperCase();
            return dorsal !== null && dorsal !== undefined && !/entrenador|delegad/i.test(pos) && st !== "BAJA";
        });

        if (squad.length === 0) {
            setStatus("Este equipo no tiene jugadores con dorsal cargados todavía.");
            return;
        }

        // Portero primero, luego por dorsal
        squad.sort((a, b) => {
            const agk = /portero|goalkeeper|gk/i.test(String(a.position ?? "")) ? 0 : 1;
            const bgk = /portero|goalkeeper|gk/i.test(String(b.position ?? "")) ? 0 : 1;
            if (agk !== bgk) return agk - bgk;
            return Number(a.shirtNumber ?? a.shirt_number ?? 99) - Number(b.shirtNumber ?? b.shirt_number ?? 99);
        });

        snapshot();
        const slots = buildFormationTokens(mode).filter((t) => t.side === side);
        const others = items.filter((it) => !(it.kind === "token" && it.subType === "player" && it.side === side));
        const newTokens = [];

        squad.forEach((p, idx) => {
            const num = p.shirtNumber ?? p.shirt_number ?? p.dorsal ?? "";
            const name = p.name ?? p.firstName ?? "";
            const isGk = /portero|goalkeeper|gk/i.test(String(p.position ?? ""));

            if (idx < slots.length) {
                newTokens.push({ ...slots[idx], id: nextId(), num, name, gk: isGk || slots[idx].gk });
            } else {
                // Suplentes alineados ordenadamente en la banda exterior
                const extraIdx = idx - slots.length;
                const benchX = side === "home" ? 80 + extraIdx * 54 : W - 80 - extraIdx * 54;
                const benchY = side === "home" ? H - 22 : 22;
                newTokens.push({
                    id: nextId(),
                    kind: "token",
                    subType: "player",
                    side,
                    num,
                    name,
                    x: clamp(benchX, 40, W - 40),
                    y: benchY,
                    r: mode === "F11" ? 17 : 19,
                    gk: isGk
                });
            }
        });

        items = [...others, ...newTokens];
        if (labelMode === "number") labelMode = "both";
        updateActiveButtons();
        render();
        setStatus(`Cargados ${squad.length} jugadores como ${side === "home" ? "Local" : "Rival"} (suplentes situados en banda).`);
    } catch (err) {
        console.error("Error cargando plantilla:", err);
        setStatus("No se pudo cargar la plantilla. Puedes editar cada ficha con doble clic.");
    }
}

function saveDraft() {
    try {
        const data = { mode, labelMode, homeColor, awayColor, showGrid, snapToGrid, items, lines };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
        setStatus("Borrador guardado en este navegador.");
    } catch (err) {
        setStatus("No se pudo guardar el borrador local.");
    }
}

function loadDraft() {
    try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (!raw) return false;
        const d = JSON.parse(raw);
        if (!Array.isArray(d.items) || !Array.isArray(d.lines)) return false;
        mode = d.mode || "F7";
        labelMode = d.labelMode || "number";
        homeColor = d.homeColor || "#1d4ed8";
        awayColor = d.awayColor || "#dc2626";
        showGrid = Boolean(d.showGrid);
        snapToGrid = Boolean(d.snapToGrid);
        items = d.items;
        lines = d.lines;
        idCounter = items.length + lines.length + 50;
        return true;
    } catch {
        return false;
    }
}

function bindEvents() {
    document.getElementById("mode-f7").addEventListener("click", () => switchMode("F7"));
    document.getElementById("mode-f11").addEventListener("click", () => switchMode("F11"));
    document.getElementById("mode-half").addEventListener("click", () => switchMode("HALF"));

    document.getElementById("label-number").addEventListener("click", () => { labelMode = "number"; updateActiveButtons(); render(); });
    document.getElementById("label-name").addEventListener("click", () => { labelMode = "name"; updateActiveButtons(); render(); });
    document.getElementById("label-both").addEventListener("click", () => { labelMode = "both"; updateActiveButtons(); render(); });

    document.querySelectorAll("[data-tool]").forEach((btn) => {
        btn.addEventListener("click", () => {
            tool = btn.dataset.tool;
            updateActiveButtons();
            setStatus(tool === "move" ? "Modo mover: arrastra fichas, material o flechas." : "Arrastra sobre el campo para trazar la línea o flecha.");
        });
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
            document.querySelectorAll(".palette-panel").forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            document.getElementById(`panel-${btn.dataset.tab}`)?.classList.add("active");
        });
    });

    document.querySelectorAll(".color-dot").forEach((dot) => {
        dot.addEventListener("click", () => {
            drawColor = dot.dataset.color;
            document.querySelectorAll(".color-dot").forEach((d) => d.classList.remove("active"));
            dot.classList.add("active");
            if (selectedRef?.group === "line") {
                const ln = lines.find((l) => l.id === selectedRef.id);
                if (ln) {
                    snapshot();
                    ln.color = drawColor;
                    render();
                }
            }
        });
    });

    document.getElementById("home-color").addEventListener("change", (e) => {
        homeColor = e.target.value;
        items.forEach((it) => { if (it.side === "home" && !it.gk) delete it.color; });
        render();
    });
    document.getElementById("away-color").addEventListener("change", (e) => {
        awayColor = e.target.value;
        items.forEach((it) => { if (it.side === "away" && !it.gk) delete it.color; });
        render();
    });

    document.getElementById("chk-grid").addEventListener("change", (e) => { showGrid = e.target.checked; render(); });
    document.getElementById("chk-snap").addEventListener("change", (e) => { snapToGrid = e.target.checked; });

    document.querySelectorAll("[data-add-token]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const kind = btn.dataset.addToken;
            const side = kind.startsWith("home") ? "home" : "away";
            const gk = kind.endsWith("gk");
            addCenteredItem({
                id: nextId(),
                kind: "token",
                subType: "player",
                side,
                num: gk ? "1" : "12",
                name: "",
                r: mode === "F11" ? 19 : 22,
                gk
            });
        });
    });

    document.querySelectorAll("[data-add-ball]").forEach((btn) => {
        btn.addEventListener("click", () => {
            addCenteredItem({ id: nextId(), kind: "token", subType: "ball", r: 12 });
        });
    });

    document.querySelectorAll("[data-add-equip]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const subType = btn.dataset.addEquip;
            const rMap = { ladder: 45, goal: 38, hurdle: 24, ring: 18 };
            const colDefault = subType === "dummy" ? "#0284c7" : drawColor;
            addCenteredItem({
                id: nextId(),
                kind: "equip",
                subType,
                color: colDefault,
                orient: "h",
                r: rMap[subType] || 18
            });
        });
    });

    document.getElementById("btn-load-home").addEventListener("click", () => loadTeamRoster("home"));
    document.getElementById("btn-load-away").addEventListener("click", () => loadTeamRoster("away"));

    document.getElementById("btn-undo").addEventListener("click", () => {
        if (history.length === 0) {
            setStatus("No hay acciones recientes para deshacer.");
            return;
        }
        const prev = JSON.parse(history.pop());
        items = prev.items;
        lines = prev.lines;
        selectedRef = null;
        render();
    });

    document.getElementById("btn-delete-selected").addEventListener("click", deleteSelected);

    document.getElementById("btn-clear-lines").addEventListener("click", () => {
        if (lines.length === 0) return;
        snapshot();
        lines = [];
        selectedRef = null;
        render();
        setStatus("Flechas eliminadas.");
    });

    document.getElementById("btn-save-draft").addEventListener("click", saveDraft);

    document.getElementById("btn-reset").addEventListener("click", () => {
        if (!confirm("¿Reiniciar fichas, material y flechas del campo?")) return;
        localStorage.removeItem(DRAFT_KEY);
        resetAll(mode);
        setStatus("Pizarra reiniciada.");
    });

    document.getElementById("btn-export").addEventListener("click", () => {
        render(true);
        const link = document.createElement("a");
        link.download = `dtfutbol-pizarra-${mode.toLowerCase()}.png`;
        link.href = canvas.toDataURL("image/png");
        link.click();
        render(false);
    });

    document.getElementById("logout-link")?.addEventListener("click", (e) => {
        e.preventDefault();
        if (typeof logout === "function") logout();
    });
}

document.addEventListener("DOMContentLoaded", () => {
    fillTeamColorSelects();
    const restored = loadDraft();
    if (!restored) {
        resetAll("F7");
    } else {
        document.getElementById("home-color").value = homeColor;
        document.getElementById("away-color").value = awayColor;
        document.getElementById("chk-grid").checked = showGrid;
        document.getElementById("chk-snap").checked = snapToGrid;
        setStatus("Borrador anterior restaurado automáticamente.");
    }
    updateActiveButtons();
    bindEvents();
    render();
    fetchTeamsForBoard();
});