type Point = [number, number];

const SPACING = 765;
const SPACING_Y = SPACING * 0.86;
const INSET = 32;
const RADIUS = 135;
const OPACITY = 0.02;
const RADII = [1, 0.6, 0.35, 0.15, 0];
const START = -459;
const BLOCKER =
  "a, button, input, textarea, select, label, iframe, img, video, canvas:not([data-voronoi]), [contenteditable], [data-vector-field], p, h1, h2, h3, h4, h5, h6, li, dt, dd, blockquote, figcaption, .logo";

interface Cell {
  core: Point[];
  r: number;
  top: number;
  bottom: number;
}

function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 0x3c6ef35f) >>> 0;
    return s / 4294967296;
  };
}

function clipPolygon(poly: Point[], value: (p: Point) => number): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const va = value(a);
    const vb = value(b);
    if (va >= 0) out.push(a);
    if (va >= 0 !== vb >= 0) {
      const t = va / (va - vb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}

function erode(poly: Point[], amount: number): Point[] {
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    area += a[0] * b[1] - b[0] * a[1];
  }
  const sign = area > 0 ? 1 : -1;
  let result = poly;
  for (let i = 0; i < poly.length && result.length >= 3; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy);
    if (len < 1e-9) continue;
    result = clipPolygon(
      result,
      (p) => (sign * (dx * (p[1] - a[1]) - dy * (p[0] - a[0]))) / len - amount,
    );
  }
  return result;
}

function makeCell(index: number, sites: Point[], minX: number, minY: number, maxX: number, maxY: number): Cell | null {
  const sx = sites[index][0];
  const sy = sites[index][1];
  let cell: Point[] = [
    [minX, minY],
    [maxX, minY],
    [maxX, maxY],
    [minX, maxY],
  ];
  for (let j = 0; j < sites.length; j++) {
    if (j === index) continue;
    const dx = sites[j][0] - sx;
    const dy = sites[j][1] - sy;
    const len = Math.hypot(dx, dy);
    if (len < 1e-9) continue;
    const nx = dx / len;
    const ny = dy / len;
    const mx = (sx + sites[j][0]) / 2;
    const my = (sy + sites[j][1]) / 2;
    cell = clipPolygon(cell, (p) => -((p[0] - mx) * nx + (p[1] - my) * ny));
    if (cell.length < 3) return null;
  }
  for (const factor of RADII) {
    const r = RADIUS * factor;
    const core = erode(cell, INSET / 2 + r);
    if (core.length >= 3) {
      let top = Infinity;
      let bottom = -Infinity;
      for (const p of core) {
        if (p[1] < top) top = p[1];
        if (p[1] > bottom) bottom = p[1];
      }
      return { core, r, top: top - r, bottom: bottom + r };
    }
  }
  return null;
}

export function initVoronoi(): void {
  const found = document.querySelector<HTMLCanvasElement>("[data-voronoi]");
  if (!found) return;
  const canvas: HTMLCanvasElement = found;
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx: CanvasRenderingContext2D = context;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(hover: none) and (pointer: coarse)").matches;

  let viewportWidth = innerWidth;
  let generatedHeight = 0;
  let rowCount = 0;
  let sites: Point[] = [];
  let scatter: Point[] | null = null;
  let entranceLive: Point[] | null = null;
  let velocities: Point[] = [];
  let cells: Cell[] = [];
  let ready = false;
  let dragging = -1;
  let animRaf = 0;
  let physicsRunning = false;

  let lastPX = 0;
  let lastPY = 0;
  let lastPT = 0;
  let dragVel: Point = [0, 0];

  const docHeight = () => Math.max(document.documentElement.scrollHeight, innerHeight);

  function addRows(height: number): number {
    let added = 0;
    while (START + rowCount * SPACING_Y < height + SPACING) {
      const y = START + rowCount * SPACING_Y;
      const rand = rng(7 + rowCount * 9973);
      for (let x = START; x < viewportWidth + SPACING; x += SPACING) {
        sites.push([x + (rand() - 0.5) * SPACING * 0.8, y + (rand() - 0.5) * SPACING * 0.8]);
        velocities.push([0, 0]);
        added++;
      }
      rowCount++;
    }
    generatedHeight = Math.max(generatedHeight, height);
    return added;
  }

  function reset(): void {
    viewportWidth = innerWidth;
    generatedHeight = 0;
    rowCount = 0;
    sites = [];
    velocities = [];
    const height = docHeight();
    addRows(height);
    if (reduced) {
      scatter = null;
      entranceLive = null;
      return;
    }
    const rand = rng(1234);
    scatter = sites.map((p) => {
      const angle = rand() * Math.PI * 2;
      const dist = SPACING * 0.41 * (0.5 + rand() * 0.5);
      return [p[0] + Math.cos(angle) * dist, p[1] + Math.sin(angle) * dist];
    });
    entranceLive = sites.map((p) => [p[0], p[1]]);
  }

  function recompute(points: Point[]): void {
    const minX = -1530;
    const minY = -1530;
    const maxX = viewportWidth + SPACING * 2;
    const maxY = Math.max(generatedHeight, docHeight()) + SPACING * 2;
    cells = [];
    for (let i = 0; i < points.length; i++) {
      const cell = makeCell(i, points, minX, minY, maxX, maxY);
      if (cell) cells.push(cell);
    }
  }

  function draw(): void {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const scroll = scrollY;
    ctx.setTransform(dpr, 0, 0, dpr, 0, -scroll * dpr);
    ctx.clearRect(0, scroll, w, h);
    ctx.fillStyle = "#222";
    ctx.strokeStyle = "#222";
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const cell of cells) {
      if (cell.bottom < scroll || cell.top > scroll + h) continue;
      ctx.beginPath();
      ctx.moveTo(cell.core[0][0], cell.core[0][1]);
      for (let k = 1; k < cell.core.length; k++) ctx.lineTo(cell.core[k][0], cell.core[k][1]);
      ctx.closePath();
      ctx.fill();
      if (cell.r > 0) {
        ctx.lineWidth = cell.r * 2;
        ctx.stroke();
      }
    }
  }

  function finishEntrance(): void {
    if (ready) return;
    ready = true;
    if (animRaf) cancelAnimationFrame(animRaf);
    animRaf = 0;
    scatter = null;
    entranceLive = null;
    recompute(sites);
    draw();
  }

  function startEntrance(): void {
    const total = 2800;
    const start = performance.now();
    canvas.style.transition = `opacity ${total * 0.7}ms ease-out`;
    requestAnimationFrame(() => {
      canvas.style.opacity = String(OPACITY);
    });
    const frame = (now: number) => {
      animRaf = 0;
      if (ready) return;
      const live = entranceLive;
      const from = scatter;
      if (!live || !from) return;
      const progress = Math.min((now - start) / total, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      for (let i = 0; i < live.length; i++) {
        const rest = sites[i];
        const origin = from[i];
        if (!rest || !origin) continue;
        live[i][0] = origin[0] + (rest[0] - origin[0]) * ease;
        live[i][1] = origin[1] + (rest[1] - origin[1]) * ease;
      }
      recompute(live);
      draw();
      if (progress < 1) animRaf = requestAnimationFrame(frame);
      else finishEntrance();
    };
    animRaf = requestAnimationFrame(frame);
  }

  function isAllowedTarget(target: EventTarget | null): boolean {
    return !(target instanceof Element && target.closest(BLOCKER));
  }

  function physicsActive(): boolean {
    if (dragging >= 0) return true;
    for (const v of velocities) {
      if (Math.abs(v[0]) >= 0.02 || Math.abs(v[1]) >= 0.02) return true;
    }
    return false;
  }

  function physicsFrame(): void {
    if (dragging < 0) {
      let moved = false;
      const minX = -1147.5;
      const maxX = viewportWidth + SPACING * 1.5;
      const minY = -1147.5;
      const maxY = generatedHeight + SPACING * 1.5;
      for (let i = 0; i < sites.length; i++) {
        const v = velocities[i];
        if (Math.abs(v[0]) < 0.02 && Math.abs(v[1]) < 0.02) {
          v[0] = 0;
          v[1] = 0;
          continue;
        }
        sites[i][0] += v[0];
        sites[i][1] += v[1];
        v[0] *= 0.94;
        v[1] *= 0.94;
        if (sites[i][0] < minX || sites[i][0] > maxX) v[0] *= -0.5;
        if (sites[i][1] < minY || sites[i][1] > maxY) v[1] *= -0.5;
        sites[i][0] = Math.min(Math.max(sites[i][0], minX), maxX);
        sites[i][1] = Math.min(Math.max(sites[i][1], minY), maxY);
        moved = true;
      }
      if (moved) recompute(sites);
      draw();
      if (physicsActive()) {
        requestAnimationFrame(physicsFrame);
      } else {
        physicsRunning = false;
      }
    } else {
      recompute(sites);
      draw();
      requestAnimationFrame(physicsFrame);
    }
  }

  function startPhysics(): void {
    if (physicsRunning) return;
    physicsRunning = true;
    requestAnimationFrame(physicsFrame);
  }

  function onPointerDown(e: PointerEvent): void {
    if (e.pointerType === "touch" || e.button !== 0 || e.defaultPrevented) return;
    if (!isAllowedTarget(e.target)) return;
    finishEntrance();
    const x = e.clientX;
    const y = e.clientY + scrollY;
    let nearest = 0;
    let best = Infinity;
    for (let i = 0; i < sites.length; i++) {
      const dx = sites[i][0] - x;
      const dy = sites[i][1] - y;
      const d = dx * dx + dy * dy;
      if (d < best) {
        best = d;
        nearest = i;
      }
    }
    dragging = nearest;
    velocities[nearest] = [0, 0];
    lastPX = e.clientX;
    lastPY = y;
    lastPT = performance.now();
    dragVel = [0, 0];
    document.documentElement.classList.add("is-dragging-bg");
    e.preventDefault();
    startPhysics();
  }

  function onPointerMove(e: PointerEvent): void {
    if (dragging < 0) {
      if (e.pointerType !== "touch") {
        document.documentElement.classList.toggle("can-drag-bg", isAllowedTarget(e.target));
      }
      return;
    }
    const now = performance.now();
    const y = e.clientY + scrollY;
    const dx = e.clientX - lastPX;
    const dy = y - lastPY;
    const dt = Math.max((now - lastPT) / 16.7, 0.5);
    dragVel = [dragVel[0] * 0.6 + (dx / dt) * 0.4, dragVel[1] * 0.6 + (dy / dt) * 0.4];
    const site = sites[dragging];
    if (site) {
      site[0] += dx;
      site[1] += dy;
    }
    lastPX = e.clientX;
    lastPY = y;
    lastPT = now;
  }

  function onPointerUp(): void {
    if (dragging < 0) return;
    const still = performance.now() - lastPT > 80;
    velocities[dragging] = still ? [0, 0] : [dragVel[0], dragVel[1]];
    dragging = -1;
    document.documentElement.classList.remove("is-dragging-bg");
    startPhysics();
  }

  function ensureHeight(): void {
    const height = docHeight();
    if (height <= generatedHeight) return;
    const before = sites.length;
    const added = addRows(height);
    if (added && scatter && entranceLive) {
      for (let k = 0; k < added; k++) {
        const p = sites[before + k];
        scatter.push([p[0], p[1]]);
        entranceLive.push([p[0], p[1]]);
      }
    }
    if (ready) recompute(sites);
  }

  canvas.style.opacity = "0";
  reset();

  if (reduced) {
    ready = true;
    canvas.style.opacity = String(OPACITY);
    recompute(sites);
    draw();
  } else {
    recompute(entranceLive ?? sites);
    draw();
    startEntrance();
  }

  let scrollScheduled = false;
  addEventListener(
    "scroll",
    () => {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(() => {
        scrollScheduled = false;
        if (ready) ensureHeight();
        draw();
      });
    },
    { passive: true },
  );

  let resizeTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (innerWidth !== viewportWidth) {
        if (animRaf) cancelAnimationFrame(animRaf);
        animRaf = 0;
        ready = true;
        reset();
        scatter = null;
        entranceLive = null;
        canvas.style.opacity = String(OPACITY);
        recompute(sites);
        draw();
      } else if (docHeight() > generatedHeight) {
        ensureHeight();
        draw();
      } else {
        draw();
      }
    }, 120);
  }).observe(document.body);

  if (!coarse) {
    addEventListener("pointerdown", onPointerDown);
    addEventListener("pointermove", onPointerMove);
    addEventListener("pointerup", onPointerUp);
    addEventListener("pointercancel", onPointerUp);
    addEventListener("blur", onPointerUp);
  }
}
