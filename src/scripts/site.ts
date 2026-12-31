import { initVectorField } from "./vector-field";
import { initVoronoi } from "./voronoi-bg";

function initFooterFieldSizing(): void {
  const field = document.querySelector<HTMLElement>(".site-footer.site-footer--field .site-footer__field");
  if (!field) return;
  const footer = field.closest<HTMLElement>(".site-footer");
  const parent = field.parentElement;
  if (!footer || !parent) return;

  const size = () => {
    if (innerWidth <= 767) {
      field.style.marginInlineStart = "";
      field.style.width = "";
      field.style.height = "";
      return;
    }
    const w = parent.clientWidth - 12;
    const n = Math.floor(w / 40) + 1;
    const r = 6 + (w - (n - 1) * 40) / 2;
    field.style.marginInlineStart = `${r - 40}px`;
    field.style.width = `${(n - 1) * 40 + 40 + 20}px`;

    const footerRect = footer.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    const avail = innerHeight - (footerRect.bottom - fieldRect.bottom) - 20;
    const rows = Math.max(8, Math.floor((avail - 96 - 6) / 40) + 1);
    field.style.height = `${rows * 40 + 20}px`;
  };

  size();
  addEventListener("resize", size);
  if (document.fonts?.ready) document.fonts.ready.then(size);
}

function initLogo(): void {
  const triangle = document.querySelector<HTMLElement>("[data-logo-triangle]");
  const lines = document.querySelector<HTMLElement>("[data-logo-lines]");
  if (!triangle || !lines) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  let current = 0;
  let raf = 0;

  const target = () => {
    const max = root.scrollHeight - innerHeight;
    if (max <= 0) return 0;
    return Math.min(Math.max(scrollY / max, 0), 1);
  };

  const apply = (p: number) => {
    triangle.style.transform = `rotate(${p * 360}deg)`;
    const opacity = p < 0.03 ? 1 - p / 0.03 : p > 0.97 ? (p - 0.97) / 0.03 : 0;
    lines.style.opacity = String(opacity);
    root.classList.toggle("logo-turned", opacity < 0.99);
  };

  const tick = () => {
    raf = 0;
    const t = target();
    current += (t - current) * (reduced ? 1 : 0.15);
    if (Math.abs(t - current) < 0.001) current = t;
    apply(current);
    if (current !== t) raf = requestAnimationFrame(tick);
  };

  const onScroll = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  apply(current);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
}

function initTransitions(): void {
  const root = document.documentElement;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => root.classList.add("is-in"));
  });

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let leaving = false;

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || reduced || leaving) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const anchor = (e.target as Element | null)?.closest?.("a");
    if (!(anchor instanceof HTMLAnchorElement)) return;
    if (anchor.hasAttribute("download")) return;
    if (anchor.target && anchor.target !== "_self") return;
    if (anchor.href.startsWith("mailto:") || anchor.href.startsWith("tel:")) return;
    const url = new URL(anchor.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    leaving = true;
    root.classList.add("is-leaving");
    window.setTimeout(() => {
      location.href = url.href;
    }, 800);
  });

  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      leaving = false;
      root.classList.remove("is-leaving");
    }
  });
}

function initSampler(root: HTMLElement): void {
  const viewport = root.querySelector<HTMLElement>(".sampler__viewport");
  const track = root.querySelector<HTMLElement>("[data-track]");
  const prevBtn = root.querySelector<HTMLButtonElement>("[data-prev]");
  const nextBtn = root.querySelector<HTMLButtonElement>("[data-next]");
  if (!viewport || !track) return;
  const items = Array.from(track.children) as HTMLElement[];
  const mq = matchMedia("(max-width: 991px)");
  let perPage = mq.matches ? 1 : 3;
  let index = 0;
  let suppressClick = false;

  const maxIndex = () => Math.max(0, items.length - perPage);

  const step = () => {
    const first = items[0];
    if (first) return first.getBoundingClientRect().width;
    return track.getBoundingClientRect().width / Math.max(items.length, 1);
  };

  const render = (offset = 0, animate = true) => {
    const max = maxIndex();
    index = Math.min(Math.max(index, 0), max);
    track.style.transition = animate ? "" : "none";
    track.style.transform = `translate3d(${-index * step() + offset}px, 0, 0)`;
    items.forEach((item, i) => {
      const visible = i >= index && i < index + perPage;
      item.setAttribute("aria-hidden", visible ? "false" : "true");
      item.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
        if (visible) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", "-1");
      });
    });
  };

  const next = () => {
    const max = maxIndex();
    index = index >= max ? 0 : Math.min(index + perPage, max);
    render(0);
  };

  const prev = () => {
    const max = maxIndex();
    index = index <= 0 ? max : Math.max(index - perPage, 0);
    render(0);
  };

  nextBtn?.addEventListener("click", next);
  prevBtn?.addEventListener("click", prev);

  let touchStartX = 0;
  let touchStartY = 0;
  viewport.addEventListener(
    "touchstart",
    (e) => {
      const t = e.touches[0];
      if (!t) return;
      touchStartX = t.clientX;
      touchStartY = t.clientY;
    },
    { passive: true },
  );
  viewport.addEventListener(
    "touchend",
    (e) => {
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next();
        else prev();
      }
    },
    { passive: true },
  );

  let pointerId = -1;
  let startX = 0;
  let dragX = 0;
  let dragging = false;
  let lastX = 0;
  let lastT = 0;
  let velocity = 0;

  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    lastX = e.clientX;
    lastT = performance.now();
    dragX = 0;
    velocity = 0;
    dragging = false;
  });

  viewport.addEventListener("pointermove", (e) => {
    if (e.pointerId !== pointerId) return;
    if (!dragging) {
      if (Math.abs(e.clientX - startX) < 5) return;
      dragging = true;
      suppressClick = true;
      viewport.classList.add("is-dragging");
      viewport.setPointerCapture(e.pointerId);
      render(0, false);
      track.style.transition = "none";
    }
    const now = performance.now();
    const dt = Math.max(now - lastT, 1);
    velocity = (e.clientX - lastX) / dt;
    lastX = e.clientX;
    lastT = now;
    dragX = e.clientX - startX;
    let offset = dragX;
    if (index <= 0 && offset > 0) offset *= 0.35;
    if (index >= maxIndex() && offset < 0) offset *= 0.35;
    track.style.transition = "none";
    track.style.transform = `translate3d(${-index * step() + offset}px, 0, 0)`;
  });

  const endDrag = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) return;
    pointerId = -1;
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    if (viewport.hasPointerCapture(e.pointerId)) viewport.releasePointerCapture(e.pointerId);
    let advance = 0;
    if (dragX < -60 || velocity < -0.4) advance = 1;
    else if (dragX > 60 || velocity > 0.4) advance = -1;
    if (advance > 0) next();
    else if (advance < 0) prev();
    else render(0);
    window.setTimeout(() => {
      suppressClick = false;
    }, 0);
  };

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  viewport.addEventListener(
    "click",
    (e) => {
      if (!suppressClick) return;
      e.preventDefault();
      e.stopPropagation();
      suppressClick = false;
    },
    true,
  );

  viewport.addEventListener("dragstart", (e) => e.preventDefault());

  addEventListener("resize", () => render(0, false));

  const onBreakpoint = () => {
    perPage = mq.matches ? 1 : 3;
    index = 0;
    render(0, false);
  };
  mq.addEventListener("change", onBreakpoint);

  render(0, false);
}

function init(): void {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  initFooterFieldSizing();
  initLogo();
  initTransitions();
  document.querySelectorAll<HTMLElement>("[data-sampler]").forEach(initSampler);
  document.querySelectorAll<HTMLElement>("[data-vector-field]").forEach((el) => initVectorField(el, reducedMotion));
  initVoronoi();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
