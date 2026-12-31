import { Perlin } from "./noise";

const TAU = Math.PI * 2;
const GRID = 40;
const LINE_LENGTH = GRID * 0.3;

interface Vec {
  x: number;
  y: number;
}

function direction(angle: number): Vec {
  return { x: Math.cos(angle), y: Math.sin(angle) };
}

function spring(progress: number, ms: number): number {
  if (progress >= 1) return 1;
  const t = (ms / 1000) * progress;
  const r = 16.33;
  const i = 12.9;
  if (progress < 0.15) return 3 * progress * progress;
  const damping = Math.exp(-0.61 * r * t);
  const omega = i * t;
  return 1 - damping * (Math.cos(omega) + ((0.61 * r) / i) * Math.sin(omega));
}

function lerpAngle(from: number, to: number, t: number): number {
  let delta = to - from;
  if (delta > Math.PI) delta -= TAU;
  if (delta < -Math.PI) delta += TAU;
  return from + delta * t;
}

function mapRange(value: number, inMin: number, inMax: number, outMin: number, outMax: number): number {
  return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
}

export function initVectorField(el: HTMLElement, reducedMotion: boolean): void {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx: CanvasRenderingContext2D = context;

  const noise = new Perlin(Math.floor(Math.random() * 10000));
  let cols = 0;
  let rows = 0;
  let current: Vec[] = [];
  let target: Vec[] = [];
  let burstFrom: Vec[] = [];
  let repulsion: number[] = [];
  let burst = false;
  let burstStart = 0;
  let time = 0;
  let lastFrame = 0;
  let raf = 0;
  let visible = true;
  let hasMouse = false;
  let mouseX = -9999;
  let mouseY = -9999;

  function paint(): void {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(34, 34, 34, 0.82)";
    ctx.lineWidth = 1.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = c + r * cols;
        let vx = current[i].x;
        let vy = current[i].y;
        const flowAngle = noise.noise(c * 0.08, r * 0.08, time) * TAU;
        vx += Math.cos(flowAngle) * 0.6;
        vy += Math.sin(flowAngle) * 0.6;
        const px = c * GRID + GRID;
        const py = r * GRID + GRID;
        if (hasMouse) {
          const dx = px - mouseX;
          const dy = py - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < 300 && dist > 0) {
            const ux = dx / dist;
            const uy = dy / dist;
            const strength = mapRange(dist, 1, 200, 0.5, 0.15);
            repulsion[i] = Math.max(repulsion[i], strength * 0.9);
            vx += ux * strength;
            vy += uy * strength;
          }
          if (repulsion[i] > 0) {
            if (dist > 0) {
              vx += (dx / dist) * repulsion[i];
              vy += (dy / dist) * repulsion[i];
            }
            repulsion[i] *= 0.99;
            if (repulsion[i] < 0.01) repulsion[i] = 0;
          }
        }
        const len = Math.hypot(vx, vy);
        if (len > 1e-6) {
          vx /= len;
          vy /= len;
        } else {
          vx = current[i].x;
          vy = current[i].y;
        }
        ctx.moveTo(px, py);
        ctx.lineTo(px + vx * LINE_LENGTH, py + vy * LINE_LENGTH);
      }
    }
    ctx.stroke();
  }

  function seedCells(scale: number, reseed = false): void {
    if (reseed) noise.seed(Math.floor(Math.random() * 10000));
    const count = cols * rows;
    current = new Array(count);
    target = new Array(count);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = c + r * cols;
        const v = direction(noise.noise(c * scale, r * scale) * TAU * 2);
        current[i] = { x: v.x, y: v.y };
        target[i] = { x: v.x, y: v.y };
      }
    }
    repulsion = new Array(count).fill(0);
  }

  function measure(): void {
    const w = el.clientWidth;
    const h = el.clientHeight;
    const nextCols = Math.max(1, Math.floor((w - 80) / GRID) + 1);
    const nextRows = Math.max(1, Math.floor((h - 80) / GRID) + 1);
    if (nextCols !== cols || nextRows !== rows) {
      cols = nextCols;
      rows = nextRows;
      seedCells(0.1);
    }
  }

  function schedule(): void {
    if (!raf) raf = requestAnimationFrame(step);
  }

  function step(now: number): void {
    raf = 0;
    if (!lastFrame) lastFrame = now;
    const dt = Math.min(now - lastFrame, 60);
    lastFrame = now;
    time += dt * 0.0003;
    if (burst) {
      const progress = Math.min((now - burstStart) / 600, 1);
      for (let i = 0; i < current.length; i++) {
        if (progress >= 1) {
          current[i].x = target[i].x;
          current[i].y = target[i].y;
        } else {
          const from = burstFrom[i];
          const to = target[i];
          const angle = lerpAngle(
            Math.atan2(from.y, from.x),
            Math.atan2(to.y, to.x),
            spring(progress, 600),
          );
          current[i].x = Math.cos(angle);
          current[i].y = Math.sin(angle);
        }
      }
      if (progress >= 1) burst = false;
    }
    paint();
    if (visible && !reducedMotion) schedule();
  }

  function reseedFromClick(): void {
    if (burst) return;
    burstFrom = current.map((v) => ({ x: v.x, y: v.y }));
    noise.seed(Math.floor(Math.random() * 10000));
    const count = cols * rows;
    target = new Array(count);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = c + r * cols;
        target[i] = direction(noise.noise(c * 0.03, r * 0.03) * TAU * 2);
      }
    }
    burstStart = performance.now();
    burst = true;
    if (!raf && visible) {
      lastFrame = 0;
      schedule();
    }
  }

  function pointTo(e: PointerEvent): void {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    hasMouse = true;
  }

  cols = Math.max(1, Math.floor((el.clientWidth - 80) / GRID) + 1);
  rows = Math.max(1, Math.floor((el.clientHeight - 80) / GRID) + 1);
  seedCells(0.03);

  if (reducedMotion) {
    time = 0;
    paint();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(el);
    return;
  }

  const onEnter = (e: PointerEvent) => pointTo(e);
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    pointTo(e);
  };
  const onLeave = () => {
    hasMouse = false;
  };
  canvas.addEventListener("pointerenter", onEnter);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("pointercancel", onLeave);
  canvas.addEventListener("click", reseedFromClick);

  const ro = new ResizeObserver(() => measure());
  ro.observe(el);

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible) {
        if (!raf) lastFrame = 0;
        schedule();
      }
    },
    { rootMargin: "120px" },
  );
  io.observe(el);

  paint();
  schedule();
}
