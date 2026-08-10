import { useEffect, useRef, useState, useCallback } from "react";
import { MAZE_GRID, GRID_W, GRID_H, START, GOAL, HAZARDS, cellCenter } from "../game/maze";
import { createBallState, stepPhysics, BALL_RADIUS } from "../game/physics";
import { resolveCollisions } from "../game/collision";
import GameUI from "./GameUI";

const GOAL_RADIUS = 0.5; // win once the spark's centre is this close to B
const HAZARD_RADIUS = 0.4; // fall once the spark's centre is this close to a burnt joint
const CALIBRATION_MS = 650;
const FALL_ANIM_MS = 480;
const COUNTDOWN_MS = 45000; // 45s on the clock before it's game over
const MAX_DT = 1 / 30; // clamp so a stalled tab doesn't fling the spark

// Same cool blue-grey palette as before -- substrate keeps the dark
// ink/night tones, but brass now does double duty as the copper trace
// colour, since that's the one material a real board and this palette
// already agreed on.
const COLORS = {
  substrateTop: "#20242b",
  substrateBottom: "#0c0e12",
  substrateWeave: "rgba(150, 165, 180, 0.045)",
  traceHi: "#e6c583",
  traceMid: "#a9803f",
  traceLo: "#4a3419",
  traceBevelHi: "rgba(255, 234, 190, 0.55)",
  traceBevelLo: "rgba(20, 12, 4, 0.6)",
  traceEdge: "rgba(20, 13, 5, 0.45)",
  viaRing: "rgba(20, 13, 5, 0.55)",
  padA: "#4a8a71",
  padB: "#a3384a",
  padHole: "#0b0d10",
  hazardVoid: "#050608",
  hazardEdge: "#a3384a",
  hazardGlow: "rgba(163, 56, 74, 0.4)",
  hazardScorch: "rgba(20, 10, 6, 0.55)",
  sparkHi: "#fff6df",
  sparkMid: "#ffd27a",
  sparkLo: "#a35c14",
  sparkGlow: "rgba(255, 200, 120, 0.5)",
  shadow: "rgba(4, 5, 7, 0.5)",
  silkscreen: "rgba(200, 206, 214, 0.32)",
};

function buildWeavePattern(ctx) {
  // Faint two-direction crosshatch -- reads as a fiberglass weave on the
  // substrate rather than the single-diagonal texture used previously.
  const size = 12;
  const off = document.createElement("canvas");
  off.width = size;
  off.height = size;
  const octx = off.getContext("2d");
  octx.strokeStyle = COLORS.substrateWeave;
  octx.lineWidth = 1;
  octx.beginPath();
  octx.moveTo(0, size);
  octx.lineTo(size, 0);
  octx.moveTo(0, 0);
  octx.lineTo(size, size);
  octx.stroke();
  return ctx.createPattern(off, "repeat");
}

function isOpenDir(col, row) {
  if (row < 0 || row >= GRID_H || col < 0 || col >= GRID_W) return false;
  return MAZE_GRID[row][col] === 0;
}

// A component pad -- ring + copper fill + drilled hole -- standing in for
// the start (A / power-in) and goal (B / target) markers.
function drawPad(ctx, pos, cell, ringColor, label) {
  const x = pos.x * cell;
  const y = pos.y * cell;
  const outerR = cell * 0.42;
  const holeR = cell * 0.14;

  const padGrad = ctx.createRadialGradient(x - outerR * 0.3, y - outerR * 0.3, outerR * 0.1, x, y, outerR);
  padGrad.addColorStop(0, COLORS.traceHi);
  padGrad.addColorStop(0.6, COLORS.traceMid);
  padGrad.addColorStop(1, COLORS.traceLo);
  ctx.fillStyle = padGrad;
  ctx.beginPath();
  ctx.arc(x, y, outerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = ringColor;
  ctx.lineWidth = Math.max(1.5, cell * 0.06);
  ctx.beginPath();
  ctx.arc(x, y, outerR - ctx.lineWidth / 2, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = COLORS.padHole;
  ctx.beginPath();
  ctx.arc(x, y, holeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLORS.viaRing;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "rgba(20,13,5,0.85)";
  ctx.font = `700 ${Math.round(cell * 0.34)}px 'Courier New', monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x, y - outerR - cell * 0.16);
}

function drawHazard(ctx, col, row, cell) {
  const x = col * cell;
  const y = row * cell;
  const cx = x + cell / 2;
  const cy = y + cell / 2;

  // Scorch smudge spreading into the copper before the burnt-through hole.
  const scorch = ctx.createRadialGradient(cx, cy, cell * 0.15, cx, cy, cell * 1.05);
  scorch.addColorStop(0, COLORS.hazardScorch);
  scorch.addColorStop(1, "rgba(20,10,6,0)");
  ctx.fillStyle = scorch;
  ctx.fillRect(x - cell * 0.5, y - cell * 0.5, cell * 2, cell * 2);

  // Red danger glow around the breach.
  const glow = ctx.createRadialGradient(cx, cy, cell * 0.1, cx, cy, cell * 0.85);
  glow.addColorStop(0, COLORS.hazardGlow);
  glow.addColorStop(1, "rgba(163, 56, 74, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - cell * 0.4, y - cell * 0.4, cell * 1.8, cell * 1.8);

  // A jagged burnt-through hole in the trace.
  const spikes = 9;
  const rBase = cell * 0.38;
  ctx.beginPath();
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2;
    const jitter = i % 2 === 0 ? 1 : 0.7;
    const r = rBase * jitter;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const voidGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rBase);
  voidGrad.addColorStop(0, "#000000");
  voidGrad.addColorStop(1, COLORS.hazardVoid);
  ctx.fillStyle = voidGrad;
  ctx.fill();
  ctx.strokeStyle = COLORS.hazardEdge;
  ctx.lineWidth = Math.max(1, cell * 0.03);
  ctx.globalAlpha = 0.6;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

// Draws the board -- substrate, copper traces with relief, junction vias,
// A/B pads, hazard breaches, and a few edge details -- onto an offscreen
// canvas at device-pixel resolution. Only needs to run once per resize;
// per-frame rendering just blits the result and draws the spark on top.
function buildStaticLayer(layerCanvas, cell, dpr, dispW, dispH, weavePattern) {
  layerCanvas.width = Math.round(dispW * dpr);
  layerCanvas.height = Math.round(dispH * dpr);
  const ctx = layerCanvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, dispW, dispH);

  // Substrate (board material).
  const grad = ctx.createLinearGradient(0, 0, 0, dispH);
  grad.addColorStop(0, COLORS.substrateTop);
  grad.addColorStop(1, COLORS.substrateBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, dispW, dispH);
  if (weavePattern) {
    ctx.fillStyle = weavePattern;
    ctx.fillRect(0, 0, dispW, dispH);
  }

  // Contact shadows cast BY the raised copper traces onto the substrate
  // beside them (light source top-left).
  const shadowW = Math.max(2, cell * 0.14);
  for (let row = 0; row < GRID_H; row++) {
    for (let col = 0; col < GRID_W; col++) {
      if (MAZE_GRID[row][col] !== 0) continue;
      const x = col * cell;
      const y = row * cell;
      if (!isOpenDir(col, row + 1)) {
        const g = ctx.createLinearGradient(0, y + cell, 0, y + cell + shadowW);
        g.addColorStop(0, COLORS.shadow);
        g.addColorStop(1, "rgba(4,5,7,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y + cell, cell, shadowW);
      }
      if (!isOpenDir(col + 1, row)) {
        const g = ctx.createLinearGradient(x + cell, 0, x + cell + shadowW, 0);
        g.addColorStop(0, COLORS.shadow);
        g.addColorStop(1, "rgba(4,5,7,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x + cell, y, shadowW, cell);
      }
    }
  }

  // Copper trace fill.
  const copperGrad = ctx.createLinearGradient(0, 0, 0, dispH);
  copperGrad.addColorStop(0, COLORS.traceHi);
  copperGrad.addColorStop(0.5, COLORS.traceMid);
  copperGrad.addColorStop(1, COLORS.traceLo);
  ctx.fillStyle = copperGrad;
  for (let row = 0; row < GRID_H; row++) {
    for (let col = 0; col < GRID_W; col++) {
      if (MAZE_GRID[row][col] === 0) {
        ctx.fillRect(col * cell, row * cell, cell + 0.5, cell + 0.5);
      }
    }
  }

  // Relief: bright bevel where a trace's top/left edge borders substrate,
  // dark bevel where its bottom/right edge does. Only on true silhouette
  // edges, so a long trace run reads as one continuous raised strip.
  const bevel = Math.max(1.2, cell * 0.08);
  for (let row = 0; row < GRID_H; row++) {
    for (let col = 0; col < GRID_W; col++) {
      if (MAZE_GRID[row][col] !== 0) continue;
      const x = col * cell;
      const y = row * cell;

      if (!isOpenDir(col, row - 1)) {
        const g = ctx.createLinearGradient(0, y, 0, y + bevel);
        g.addColorStop(0, COLORS.traceBevelHi);
        g.addColorStop(1, "rgba(255,234,190,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, cell, bevel);
      }
      if (!isOpenDir(col - 1, row)) {
        const g = ctx.createLinearGradient(x, 0, x + bevel, 0);
        g.addColorStop(0, COLORS.traceBevelHi);
        g.addColorStop(1, "rgba(255,234,190,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x, y, bevel, cell);
      }
      if (!isOpenDir(col, row + 1)) {
        const g = ctx.createLinearGradient(0, y + cell - bevel, 0, y + cell);
        g.addColorStop(0, "rgba(20,12,4,0)");
        g.addColorStop(1, COLORS.traceBevelLo);
        ctx.fillStyle = g;
        ctx.fillRect(x, y + cell - bevel, cell, bevel);
      }
      if (!isOpenDir(col + 1, row)) {
        const g = ctx.createLinearGradient(x + cell - bevel, 0, x + cell, 0);
        g.addColorStop(0, "rgba(20,12,4,0)");
        g.addColorStop(1, COLORS.traceBevelLo);
        ctx.fillStyle = g;
        ctx.fillRect(x + cell - bevel, y, bevel, cell);
      }
    }
  }

  // Crisp etched line along the trace/substrate boundary.
  ctx.strokeStyle = COLORS.traceEdge;
  ctx.lineWidth = 1;
  for (let row = 0; row < GRID_H; row++) {
    for (let col = 0; col < GRID_W; col++) {
      if (MAZE_GRID[row][col] === 0) {
        ctx.strokeRect(col * cell + 0.5, row * cell + 0.5, cell - 1, cell - 1);
      }
    }
  }

  // Junction / turn / dead-end vias -- small raised copper pads dropped
  // wherever the trace isn't a plain straight-through run, following the
  // maze's actual topology (no manual placement needed).
  for (let row = 0; row < GRID_H; row++) {
    for (let col = 0; col < GRID_W; col++) {
      if (MAZE_GRID[row][col] !== 0) continue;
      const n = isOpenDir(col, row - 1);
      const s = isOpenDir(col, row + 1);
      const w = isOpenDir(col - 1, row);
      const e = isOpenDir(col + 1, row);
      const openCount = [n, s, w, e].filter(Boolean).length;
      const straightThrough = (n && s && !w && !e) || (w && e && !n && !s);
      if (straightThrough) continue;
      if (openCount === 0) continue; // isolated pad cells (A/B) drawn separately

      const cx = col * cell + cell / 2;
      const cy = row * cell + cell / 2;
      const r = cell * 0.28;
      const viaGrad = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
      viaGrad.addColorStop(0, COLORS.traceHi);
      viaGrad.addColorStop(1, COLORS.traceMid);
      ctx.fillStyle = viaGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = COLORS.viaRing;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // Hazard breaches.
  for (const h of HAZARDS) {
    drawHazard(ctx, h.col, h.row, cell);
  }

  // Start (power in) / goal (target) pads.
  drawPad(ctx, cellCenter(START.col, START.row), cell, COLORS.padA, "IN");
  drawPad(ctx, cellCenter(GOAL.col, GOAL.row), cell, COLORS.padB, "OUT");

  // Board-edge detail: corner mounting holes and a thin edge outline,
  // the way a real PCB is routed and drilled.
  const edgeInset = cell * 0.55;
  const holeR = cell * 0.22;
  const corners = [
    [edgeInset, edgeInset],
    [dispW - edgeInset, edgeInset],
    [edgeInset, dispH - edgeInset],
    [dispW - edgeInset, dispH - edgeInset],
  ];
  for (const [cx, cy] of corners) {
    ctx.fillStyle = COLORS.padHole;
    ctx.beginPath();
    ctx.arc(cx, cy, holeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.traceMid;
    ctx.lineWidth = Math.max(1.5, cell * 0.05);
    ctx.beginPath();
    ctx.arc(cx, cy, holeR + ctx.lineWidth * 0.6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(200,206,214,0.14)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(2, 2, dispW - 4, dispH - 4);

  // Faint silkscreen batch text along the bottom edge.
  ctx.fillStyle = COLORS.silkscreen;
  ctx.font = `${Math.max(8, cell * 0.34)}px 'Courier New', monospace`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("MEMQRY // PCB-07", cell * 0.5, dispH - cell * 0.22);
}

export default function GameCanvas({ controller, controlMode, t, onWin }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const staticLayerRef = useRef(null);
  const ballRef = useRef(null);
  const dimsRef = useRef({ cell: 20, dpr: 1, dispW: 0, dispH: 0 });
  const elapsedRef = useRef(0);
  const wonRef = useRef(false);
  const fallStateRef = useRef("playing"); // 'playing' | 'falling' | 'fell'
  const fallStartRef = useRef(0);
  const gameOverReasonRef = useRef("hazard"); // 'hazard' | 'timeout'
  const calibratingRef = useRef(controlMode === "tilt");
  const weaveRef = useRef(null);
  const needsRebuildRef = useRef(true);

  const [calibratingUI, setCalibratingUI] = useState(controlMode === "tilt");
  const [elapsedDisplay, setElapsedDisplay] = useState(0);
  const [remainingDisplay, setRemainingDisplay] = useState(COUNTDOWN_MS);
  const [fellUI, setFellUI] = useState(false);
  const [gameOverReason, setGameOverReason] = useState("hazard");

  if (!staticLayerRef.current && typeof document !== "undefined") {
    staticLayerRef.current = document.createElement("canvas");
  }
  if (!ballRef.current) {
    const start = cellCenter(START.col, START.row);
    ballRef.current = createBallState(start.x, start.y);
  }

  const resetRound = useCallback(() => {
    const start = cellCenter(START.col, START.row);
    const ball = ballRef.current;
    ball.x = start.x;
    ball.y = start.y;
    ball.vx = 0;
    ball.vy = 0;
    elapsedRef.current = 0;
    setElapsedDisplay(0);
    setRemainingDisplay(COUNTDOWN_MS);
    fallStateRef.current = "playing";
    setFellUI(false);

    if (controlMode === "tilt" && controller && typeof controller.recalibrate === "function") {
      controller.recalibrate();
      calibratingRef.current = true;
      setCalibratingUI(true);
      setTimeout(() => {
        calibratingRef.current = false;
        setCalibratingUI(false);
      }, CALIBRATION_MS);
    }
  }, [controlMode, controller]);

  // Calibration window before tilt starts affecting the spark (first mount).
  useEffect(() => {
    if (controlMode !== "tilt") return;
    if (typeof controller.recalibrate === "function") controller.recalibrate();
    calibratingRef.current = true;
    setCalibratingUI(true);
    const id = setTimeout(() => {
      calibratingRef.current = false;
      setCalibratingUI(false);
    }, CALIBRATION_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controlMode]);

  // Low-frequency timer display, decoupled from the physics loop.
  useEffect(() => {
    const id = setInterval(() => {
      if (!wonRef.current && fallStateRef.current === "playing") {
        setElapsedDisplay(elapsedRef.current);
        setRemainingDisplay(Math.max(0, COUNTDOWN_MS - elapsedRef.current));
      }
    }, 100);
    return () => clearInterval(id);
  }, []);

  // Canvas sizing, responsive to the container.
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      // Prevent the canvas from exceeding the viewport height (avoid overflow)
      const viewportSafePadding = 120; // px reserved for UI/top/bottom chrome
      const availableHeight = Math.max(0, Math.min(rect.height, window.innerHeight - viewportSafePadding));

      const cell = Math.floor(
        Math.min(rect.width / GRID_W, availableHeight / GRID_H) * 100
      ) / 100;
      const dispW = cell * GRID_W;
      const dispH = cell * GRID_H;

      // Set displayed size but also respect container bounds via max sizes
      canvas.style.width = `${dispW}px`;
      canvas.style.height = `${dispH}px`;
      canvas.width = Math.round(dispW * dpr);
      canvas.height = Math.round(dispH * dpr);

      dimsRef.current = { cell, dpr, dispW, dispH };
      needsRebuildRef.current = true;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Main loop: physics + collision + render, driven by requestAnimationFrame.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let raf;
    let last = performance.now();

    function draw(fallProgress) {
      const { cell, dpr, dispW, dispH } = dimsRef.current;
      if (!dispW || !dispH) return;

      if (!weaveRef.current) weaveRef.current = buildWeavePattern(ctx);
      if (needsRebuildRef.current) {
        buildStaticLayer(staticLayerRef.current, cell, dpr, dispW, dispH, weaveRef.current);
        needsRebuildRef.current = false;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(staticLayerRef.current, 0, 0);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (fallStateRef.current === "fell") return; // spark has burned out

      const ball = ballRef.current;
      const bx = ball.x * cell;
      const by = ball.y * cell;
      const scale = fallProgress != null ? Math.max(0, 1 - fallProgress) : 1;
      const r = BALL_RADIUS * cell * scale;
      if (r <= 0.2) return;

      // Contact shadow.
      ctx.fillStyle = COLORS.shadow;
      ctx.beginPath();
      ctx.ellipse(bx, by + r * 0.55, r * 0.85, r * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Live-current glow halo, gently flickering.
      const flicker = 0.85 + 0.15 * Math.sin(last * 0.012);
      const glowR = r * 2.4 * flicker;
      const glow = ctx.createRadialGradient(bx, by, r * 0.4, bx, by, glowR);
      glow.addColorStop(0, COLORS.sparkGlow);
      glow.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Tiny arcing tendrils for a "live wire" feel.
      if (scale > 0.4) {
        ctx.strokeStyle = "rgba(255,246,223,0.7)";
        ctx.lineWidth = Math.max(0.6, r * 0.14);
        for (let i = 0; i < 3; i++) {
          const seed = last * 0.006 + i * 2.1;
          const angle = seed * 2.4 + i;
          const len = r * (1.1 + 0.4 * Math.sin(seed * 3));
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(angle) * len, by + Math.sin(angle) * len);
          ctx.stroke();
        }
      }

      // Incandescent core.
      const bgrad = ctx.createRadialGradient(
        bx - r * 0.3,
        by - r * 0.35,
        r * 0.1,
        bx,
        by,
        r * 1.05
      );
      bgrad.addColorStop(0, COLORS.sparkHi);
      bgrad.addColorStop(0.55, COLORS.sparkMid);
      bgrad.addColorStop(1, COLORS.sparkLo);
      ctx.fillStyle = bgrad;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(163,92,20,0.6)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function loop(now) {
      const dt = Math.min((now - last) / 1000, MAX_DT);
      last = now;

      if (wonRef.current) return; // screen is transitioning away

      if (fallStateRef.current === "playing") {
        if (!calibratingRef.current) {
          const tilt = controller.getTilt();
          const ball = ballRef.current;
          stepPhysics(ball, tilt.x, tilt.y, dt);
          resolveCollisions(ball, BALL_RADIUS);
          elapsedRef.current += dt * 1000;

          const goalCenter = cellCenter(GOAL.col, GOAL.row);
          const distToGoal = Math.hypot(ball.x - goalCenter.x, ball.y - goalCenter.y);
          if (distToGoal < GOAL_RADIUS) {
            wonRef.current = true;
            draw();
            onWin(elapsedRef.current);
            return;
          }

          for (const h of HAZARDS) {
            const hc = cellCenter(h.col, h.row);
            const distToHazard = Math.hypot(ball.x - hc.x, ball.y - hc.y);
            if (distToHazard < HAZARD_RADIUS) {
              fallStateRef.current = "falling";
              fallStartRef.current = now;
              gameOverReasonRef.current = "hazard";
              ball.vx = 0;
              ball.vy = 0;
              ball.x = hc.x;
              ball.y = hc.y;
              break;
            }
          }

          if (fallStateRef.current === "playing" && elapsedRef.current >= COUNTDOWN_MS) {
            fallStateRef.current = "falling";
            fallStartRef.current = now;
            gameOverReasonRef.current = "timeout";
            ball.vx = 0;
            ball.vy = 0;
          }
        }
        draw();
      } else if (fallStateRef.current === "falling") {
        const progress = Math.min(1, (now - fallStartRef.current) / FALL_ANIM_MS);
        draw(progress);
        if (progress >= 1) {
          fallStateRef.current = "fell";
          setGameOverReason(gameOverReasonRef.current);
          setFellUI(true);
        }
      } else {
        draw();
      }

      raf = requestAnimationFrame(loop);
    }

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [controller, onWin]);

  return (
    <div className="relative w-full h-full bg-night flex flex-col overflow-hidden">
      <div
        ref={containerRef}
        className="flex-1 flex items-center justify-center px-2 pb-[calc(0.5rem+var(--safe-bottom))] pt-14"
      >
        <canvas
          ref={canvasRef}
          className="rounded-sm shadow-[0_10px_30px_rgba(0,0,0,0.55)]"
          style={{ maxWidth: "100%", maxHeight: "100%", width: "auto", height: "auto" }}
        />
      </div>
      <GameUI
        elapsedMs={elapsedDisplay}
        remainingMs={remainingDisplay}
        controlMode={controlMode}
        calibrating={calibratingUI}
        t={t}
      />

      {fellUI && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-night/80 backdrop-blur-sm px-8">
          <div className="stone-bg border border-brass/30 rounded-sm px-7 py-8 text-center max-w-xs shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
            {gameOverReason === "timeout" ? (
              <svg
                viewBox="0 0 48 48"
                className="w-10 h-10 mx-auto mb-4 text-wax"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <circle cx="24" cy="26" r="17" />
                <path d="M24 16 L24 26 L32 30" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M17 6 L31 6" strokeLinecap="round" />
                <path d="M24 6 L24 9" strokeLinecap="round" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 48 48"
                className="w-10 h-10 mx-auto mb-4 text-wax"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M24 5 L44 40 L4 40 Z" strokeLinejoin="round" />
                <path d="M26 17 L18 27 L24 27 L22 35 L31 24 L25 24 Z" fill="currentColor" stroke="none" />
              </svg>
            )}
            <h3 className="font-display italic font-bold text-paper text-xl mb-2">
              {gameOverReason === "timeout" ? t.timeoutTitle : t.fallTitle}
            </h3>
            <p className="font-body text-parchment/85 text-sm leading-relaxed mb-6">
              {gameOverReason === "timeout" ? t.timeoutBody : t.fallBody}
            </p>
            <button
              type="button"
              onClick={resetRound}
              className="stamp-text text-xs tracking-[0.2em] uppercase text-ink bg-brassLight px-6 py-3 rounded-sm border-2 border-brass shadow-[0_3px_0_0_#7a5c34] active:translate-y-1 active:shadow-none transition-all"
            >
              {t.fallRetry}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
