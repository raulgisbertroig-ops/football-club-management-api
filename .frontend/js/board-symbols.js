window.BoardSymbols = (() => {
    const TEAM_COLORS = [
        { label: "Azul", hex: "#1d4ed8" },
        { label: "Rojo", hex: "#dc2626" },
        { label: "Blanco", hex: "#ffffff" },
        { label: "Amarillo", hex: "#facc15" },
        { label: "Granate", hex: "#991b1b" },
        { label: "Morado", hex: "#7c3aed" },
        { label: "Naranja", hex: "#f97316" },
        { label: "Verde", hex: "#16a34a" },
        { label: "Celeste", hex: "#0ea5e9" },
        { label: "Rosa", hex: "#ec4899" },
        { label: "Gris", hex: "#64748b" },
        { label: "Negro", hex: "#111827" }
    ];

    function isLightColor(hex) {
        const clean = String(hex || "").replace("#", "");
        if (clean.length !== 6) return false;
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return (0.299 * r + 0.587 * g + 0.114 * b) > 165;
    }

    function drawRoundedRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    function shortLabel(text, maxLen = 13) {
        const s = String(text || "").trim();
        return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
    }

    function drawSelectionRing(ctx, x, y, r) {
        ctx.save();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function drawPitch(ctx, W, H, mode, showGrid) {
        const PAD = 46;
        const fx = PAD;
        const fy = PAD;
        const fw = W - PAD * 2;
        const fh = H - PAD * 2;

        ctx.fillStyle = "#26633e";
        ctx.fillRect(0, 0, W, H);

        // Franjas de césped
        const stripes = mode === "HALF" ? 10 : 12;
        if (mode === "HALF") {
            const sh = fh / stripes;
            for (let i = 0; i < stripes; i++) {
                ctx.fillStyle = i % 2 === 0 ? "#2f7a4b" : "#358753";
                ctx.fillRect(fx, fy + i * sh, fw, sh);
            }
        } else {
            const sw = fw / stripes;
            for (let i = 0; i < stripes; i++) {
                ctx.fillStyle = i % 2 === 0 ? "#2f7a4b" : "#358753";
                ctx.fillRect(fx + i * sw, fy, sw, fh);
            }
        }

        // Cuadrícula de alineación opcional
        if (showGrid) {
            ctx.save();
            ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
            ctx.lineWidth = 1;
            for (let x = fx; x <= fx + fw; x += 40) {
                ctx.beginPath();
                ctx.moveTo(x, fy);
                ctx.lineTo(x, fy + fh);
                ctx.stroke();
            }
            for (let y = fy; y <= fy + fh; y += 40) {
                ctx.beginPath();
                ctx.moveTo(fx, y);
                ctx.lineTo(fx + fw, y);
                ctx.stroke();
            }
            ctx.restore();
        }

        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
        ctx.lineWidth = 3;
        ctx.strokeRect(fx, fy, fw, fh);

        if (mode === "HALF") {
            // Medio campo verticalizado: portería abajo, semicírculo central arriba
            const boxW = 580;
            const boxH = 220;
            const smallW = 250;
            const smallH = 78;
            const goalW = 190;
            const goalH = 24;

            ctx.strokeRect(W / 2 - boxW / 2, fy + fh - boxH, boxW, boxH);
            ctx.strokeRect(W / 2 - smallW / 2, fy + fh - smallH, smallW, smallH);
            ctx.strokeRect(W / 2 - goalW / 2, fy + fh, goalW, goalH);

            ctx.beginPath();
            ctx.arc(W / 2, fy + fh - 150, 4.5, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(W / 2, fy + fh - 150, 105, Math.PI * 1.18, Math.PI * 1.82);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(W / 2, fy, 115, 0, Math.PI);
            ctx.stroke();
        } else {
            // Campo completo horizontal (F7 / F11)
            ctx.beginPath();
            ctx.moveTo(W / 2, fy);
            ctx.lineTo(W / 2, fy + fh);
            ctx.stroke();

            const centerR = mode === "F11" ? 80 : 66;
            ctx.beginPath();
            ctx.arc(W / 2, H / 2, centerR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(W / 2, H / 2, 4.5, 0, Math.PI * 2);
            ctx.fill();

            const boxW = mode === "F11" ? 175 : 145;
            const boxH = mode === "F11" ? 390 : 326;
            const penDist = mode === "F11" ? 124 : 110;
            const goalW = 20;
            const goalH = mode === "F11" ? 104 : 86;

            // Izquierda
            ctx.strokeRect(fx, H / 2 - boxH / 2, boxW, boxH);
            ctx.strokeRect(fx - goalW, H / 2 - goalH / 2, goalW, goalH);
            ctx.beginPath();
            ctx.arc(fx + penDist, H / 2, 4, 0, Math.PI * 2);
            ctx.fill();

            // Derecha
            ctx.strokeRect(fx + fw - boxW, H / 2 - boxH / 2, boxW, boxH);
            ctx.strokeRect(fx + fw, H / 2 - goalH / 2, goalW, goalH);
            ctx.beginPath();
            ctx.arc(fx + fw - penDist, H / 2, 4, 0, Math.PI * 2);
            ctx.fill();

            if (mode === "F11") {
                ctx.strokeRect(fx, H / 2 - 90, 56, 180);
                ctx.strokeRect(fx + fw - 56, H / 2 - 90, 56, 180);
                ctx.beginPath();
                ctx.arc(fx + penDist, H / 2, 74, -0.64, 0.64);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(fx + fw - penDist, H / 2, 74, Math.PI - 0.64, Math.PI + 0.64);
                ctx.stroke();
            }
        }

        const label = mode === "F7" ? "Fútbol 7" : (mode === "F11" ? "Fútbol 11" : "Medio campo");
        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
        ctx.font = "700 13px system-ui, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`DTFutbol · ${label}`, fx + 8, fy - 14);
    }

    function drawBall(ctx, item, isSelected) {
        if (isSelected) drawSelectionRing(ctx, item.x, item.y, item.r + 6);
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = "transparent";
        ctx.fillStyle = "#111827";
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawToken(ctx, item, labelMode, isSelected, homeColor, awayColor) {
        if (item.subType === "ball") {
            drawBall(ctx, item, isSelected);
            return;
        }

        const fill = item.color
            ? item.color
            : item.gk
                ? (item.side === "home" ? "#f59e0b" : "#10b981")
                : (item.side === "home" ? homeColor : awayColor);
        const textColor = isLightColor(fill) ? "#111827" : "#ffffff";
        const displayNum = item.num !== undefined && item.num !== null && item.num !== "" ? String(item.num) : "";
        const displayName = shortLabel(item.name || (displayNum ? `#${displayNum}` : "Jug."));

        if (labelMode === "name") {
            ctx.save();
            ctx.font = "700 12px system-ui, sans-serif";
            const pillW = Math.max(58, ctx.measureText(displayName).width + 18);
            const pillH = 26;
            const px = item.x - pillW / 2;
            const py = item.y - pillH / 2;

            if (isSelected) {
                ctx.strokeStyle = "#fde047";
                ctx.lineWidth = 3;
                ctx.setLineDash([5, 4]);
                drawRoundedRect(ctx, px - 4, py - 4, pillW + 8, pillH + 8, 16);
                ctx.stroke();
                ctx.setLineDash([]);
            }

            ctx.shadowColor = "rgba(0,0,0,0.35)";
            ctx.shadowBlur = 6;
            ctx.shadowOffsetY = 2;
            ctx.fillStyle = fill;
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2.4;
            drawRoundedRect(ctx, px, py, pillW, pillH, 13);
            ctx.fill();
            ctx.stroke();

            ctx.shadowColor = "transparent";
            ctx.fillStyle = textColor;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(displayName, item.x, item.y + 0.5);
            ctx.restore();
            return;
        }

        if (isSelected) drawSelectionRing(ctx, item.x, item.y, item.r + 6);

        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.35)";
        ctx.shadowBlur = 7;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = fill;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = "transparent";
        ctx.fillStyle = textColor;
        ctx.font = `800 ${item.r >= 21 ? 14 : 12.5}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(displayNum, item.x, item.y + 0.5);

        if (labelMode === "both" && item.name) {
            ctx.font = "700 11px system-ui, sans-serif";
            const nm = shortLabel(item.name, 14);
            const bw = ctx.measureText(nm).width + 12;
            const bh = 18;
            const bx = item.x - bw / 2;
            const by = item.y + item.r + 3;

            ctx.fillStyle = "rgba(15, 23, 42, 0.84)";
            drawRoundedRect(ctx, bx, by, bw, bh, 9);
            ctx.fill();

            ctx.fillStyle = "#ffffff";
            ctx.fillText(nm, item.x, by + bh / 2 + 0.5);
        }
        ctx.restore();
    }

    function drawEquipment(ctx, item, isSelected) {
        if (isSelected) drawSelectionRing(ctx, item.x, item.y, item.r + 8);
        const col = item.color || "#f97316";

        ctx.save();
        ctx.translate(item.x, item.y);
        if (item.orient === "v" && ["ladder", "hurdle", "goal"].includes(item.subType)) {
            ctx.rotate(Math.PI / 2);
        }
        ctx.shadowColor = "rgba(0,0,0,0.32)";
        ctx.shadowBlur = 5;
        ctx.shadowOffsetY = 2;

        switch (item.subType) {
            case "cone":
                // Cono clásico con franja blanca
                ctx.fillStyle = "#ea580c";
                ctx.fillRect(-13, 8, 26, 5);
                ctx.beginPath();
                ctx.moveTo(0, -15);
                ctx.lineTo(-10, 9);
                ctx.lineTo(10, 9);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = "#ffffff";
                ctx.beginPath();
                ctx.moveTo(-4.5, -4);
                ctx.lineTo(4.5, -4);
                ctx.lineTo(7, 3);
                ctx.lineTo(-7, 3);
                ctx.closePath();
                ctx.fill();
                break;

            case "disc":
                // Seta / chino marcador
                ctx.fillStyle = col;
                ctx.strokeStyle = "rgba(0,0,0,0.35)";
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.ellipse(0, 2, 13, 8, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = "rgba(255,255,255,0.45)";
                ctx.beginPath();
                ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
                ctx.fill();
                break;

            case "pole":
                // Pica vertical de entrenamiento
                ctx.fillStyle = "rgba(0,0,0,0.35)";
                ctx.beginPath();
                ctx.ellipse(0, 20, 6, 3, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = col;
                ctx.lineWidth = 5;
                ctx.lineCap = "round";
                ctx.beginPath();
                ctx.moveTo(0, -22);
                ctx.lineTo(0, 20);
                ctx.stroke();
                break;

            case "ladder":
                // Escalera de agilidad
                ctx.strokeStyle = "#1f2937";
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(-66, -13);
                ctx.lineTo(66, -13);
                ctx.moveTo(-66, 13);
                ctx.lineTo(66, 13);
                ctx.stroke();
                ctx.strokeStyle = "#facc15";
                ctx.lineWidth = 3.5;
                for (let x = -60; x <= 60; x += 20) {
                    ctx.beginPath();
                    ctx.moveTo(x, -13);
                    ctx.lineTo(x, 13);
                    ctx.stroke();
                }
                break;

            case "hurdle":
                // Valla amarilla
                ctx.strokeStyle = item.color === "#111827" ? "#111827" : "#facc15";
                ctx.lineWidth = 4.5;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.beginPath();
                ctx.moveTo(-26, 10);
                ctx.lineTo(-26, -8);
                ctx.lineTo(26, -8);
                ctx.lineTo(26, 10);
                ctx.stroke();
                break;

            case "ring":
                // Aro de coordinación
                ctx.strokeStyle = col;
                ctx.lineWidth = 4.5;
                ctx.beginPath();
                ctx.arc(0, 0, 17, 0, Math.PI * 2);
                ctx.stroke();
                break;

            case "goal":
                // Mini-portería con red
                ctx.fillStyle = "rgba(255,255,255,0.18)";
                ctx.fillRect(-46, -15, 92, 26);
                ctx.strokeStyle = "rgba(255,255,255,0.5)";
                ctx.lineWidth = 1;
                for (let x = -38; x <= 38; x += 10) {
                    ctx.beginPath();
                    ctx.moveTo(x, -15);
                    ctx.lineTo(x, 11);
                    ctx.stroke();
                }
                ctx.beginPath();
                ctx.moveTo(-46, -6);
                ctx.lineTo(46, -6);
                ctx.moveTo(-46, 3);
                ctx.lineTo(46, 3);
                ctx.stroke();
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 4.5;
                ctx.beginPath();
                ctx.moveTo(-46, 11);
                ctx.lineTo(-46, -15);
                ctx.lineTo(46, -15);
                ctx.lineTo(46, 11);
                ctx.stroke();
                break;

            case "flag":
                // Banderín de córner
                ctx.strokeStyle = "#facc15";
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.moveTo(-4, 18);
                ctx.lineTo(-4, -18);
                ctx.stroke();
                ctx.fillStyle = "#dc2626";
                ctx.beginPath();
                ctx.moveTo(-4, -18);
                ctx.lineTo(14, -11);
                ctx.lineTo(-4, -4);
                ctx.closePath();
                ctx.fill();
                break;

            case "dummy":
                // Barrera / muñeco de falta
                ctx.fillStyle = col === "#ffffff" ? "#0284c7" : col;
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 2;
                drawRoundedRect(ctx, -12, -16, 24, 34, 8);
                ctx.fill();
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(0, -21, 6.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                break;
        }
        ctx.restore();
    }

    function drawArrowHeadLocal(ctx, x, y, size, color, reverse = false) {
        ctx.fillStyle = color;
        ctx.beginPath();
        if (reverse) {
            ctx.moveTo(x, y);
            ctx.lineTo(x + size, y - size * 0.55);
            ctx.lineTo(x + size, y + size * 0.55);
        } else {
            ctx.moveTo(x, y);
            ctx.lineTo(x - size, y - size * 0.55);
            ctx.lineTo(x - size, y + size * 0.55);
        }
        ctx.closePath();
        ctx.fill();
    }

    function drawTacticalLine(ctx, line, isSelected) {
        const dx = line.to.x - line.from.x;
        const dy = line.to.y - line.from.y;
        const dist = Math.hypot(dx, dy);
        const color = line.color || "#ffe066";

        if (dist < 4) {
            ctx.save();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(line.from.x, line.from.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return;
        }

        const angle = Math.atan2(dy, dx);
        const flipped = angle > Math.PI / 2 || angle < -Math.PI / 2;

        ctx.save();
        ctx.translate(line.from.x, line.from.y);
        ctx.rotate(angle);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        if (isSelected) {
            ctx.shadowColor = "#fde047";
            ctx.shadowBlur = 10;
        }

        switch (line.subType) {
            case "attack": {
                const headLen = Math.min(28, dist * 0.35);
                const shaftHalf = 11;
                const headHalf = 22;
                ctx.globalAlpha = 0.86;
                ctx.fillStyle = color;
                ctx.strokeStyle = "#ffffff";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, -shaftHalf);
                ctx.lineTo(dist - headLen, -shaftHalf);
                ctx.lineTo(dist - headLen, -headHalf);
                ctx.lineTo(dist, 0);
                ctx.lineTo(dist - headLen, headHalf);
                ctx.lineTo(dist - headLen, shaftHalf);
                ctx.lineTo(0, shaftHalf);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                ctx.globalAlpha = 1;
                ctx.shadowColor = "transparent";
                ctx.save();
                ctx.translate((dist - headLen) / 2, 0);
                if (flipped) ctx.rotate(Math.PI);
                ctx.fillStyle = isLightColor(color) ? "#111827" : "#ffffff";
                ctx.font = "800 12px system-ui, sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                if (dist > 78) ctx.fillText("ATAQUE", 0, 0.5);
                ctx.restore();
                break;
            }

            case "measure": {
                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.moveTo(8, 0);
                ctx.lineTo(dist - 8, 0);
                ctx.stroke();
                drawArrowHeadLocal(ctx, 0, 0, 12, color, true);
                drawArrowHeadLocal(ctx, dist, 0, 12, color, false);

                ctx.save();
                ctx.translate(dist / 2, 0);
                if (flipped) ctx.rotate(Math.PI);
                ctx.shadowColor = "transparent";
                const text = line.label || "15 m";
                ctx.font = "700 12px system-ui, sans-serif";
                const tw = ctx.measureText(text).width + 14;
                ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
                drawRoundedRect(ctx, -tw / 2, -11, tw, 22, 8);
                ctx.fill();
                ctx.fillStyle = "#ffffff";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(text, 0, 0.5);
                ctx.restore();
                break;
            }

            case "wavy": {
                ctx.lineWidth = 3.6;
                const end = Math.max(0, dist - 14);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                for (let x = 2; x <= end; x += 3) {
                    ctx.lineTo(x, Math.sin(x * 0.27) * 6.5);
                }
                ctx.stroke();
                drawArrowHeadLocal(ctx, dist, 0, 15, color);
                break;
            }

            case "zigzag": {
                ctx.lineWidth = 3.6;
                const end = Math.max(0, dist - 14);
                const step = 13;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                let up = true;
                for (let x = step; x < end; x += step) {
                    ctx.lineTo(x, up ? -7.5 : 7.5);
                    up = !up;
                }
                ctx.lineTo(end, 0);
                ctx.stroke();
                drawArrowHeadLocal(ctx, dist, 0, 15, color);
                break;
            }

            case "dashed":
                ctx.lineWidth = 3.8;
                ctx.setLineDash([12, 8]);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.max(0, dist - 12), 0);
                ctx.stroke();
                ctx.setLineDash([]);
                drawArrowHeadLocal(ctx, dist, 0, 15, color);
                break;

            case "dotted":
                ctx.lineWidth = 4.2;
                ctx.setLineDash([1, 10]);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.max(0, dist - 12), 0);
                ctx.stroke();
                ctx.setLineDash([]);
                drawArrowHeadLocal(ctx, dist, 0, 15, color);
                break;

            case "dotdash":
                ctx.lineWidth = 3.8;
                ctx.setLineDash([14, 7, 2, 7]);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.max(0, dist - 12), 0);
                ctx.stroke();
                ctx.setLineDash([]);
                drawArrowHeadLocal(ctx, dist, 0, 15, color);
                break;

            case "plain":
                ctx.lineWidth = 3.8;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(dist, 0);
                ctx.stroke();
                break;

            case "solid":
            default:
                ctx.lineWidth = 3.8;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.max(0, dist - 12), 0);
                ctx.stroke();
                drawArrowHeadLocal(ctx, dist, 0, 15, color);
                break;
        }
        ctx.restore();

        // Tiradores en los extremos cuando la flecha está seleccionada
        if (isSelected) {
            [line.from, line.to].forEach((pt) => {
                ctx.save();
                ctx.fillStyle = "#fde047";
                ctx.strokeStyle = "#111827";
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            });
        }
    }

    return {
        TEAM_COLORS,
        drawPitch,
        drawToken,
        drawEquipment,
        drawTacticalLine
    };
})();