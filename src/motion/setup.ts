"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ease, isTouch, onPage, onScroll, prefersReducedMotion, setTransition } from "@/engine";

gsap.registerPlugin(ScrollTrigger);

function shuffleIndices(count: number) {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function computeTransitionGrid(width: number, height: number, targetSize = 80) {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const cols = Math.max(1, Math.round(safeW / targetSize));
  const cell = safeW / cols;
  const rows = Math.max(1, Math.ceil(safeH / cell));
  return { cols, rows, cell };
}

export function setupMotion(): Promise<void> | void {
  const root = document.documentElement;
  let preloaderPromise: Promise<void> | undefined;

  if (root.classList.contains("is-preloading")) {
    const preloader = document.getElementById("preloader");
    if (preloader && !prefersReducedMotion()) {
      preloaderPromise = new Promise<void>((resolve) => {
        const bg = preloader.querySelector<HTMLElement>(".preloader__bg");
        const grid = preloader.querySelector<HTMLElement>(".preloader__grid");
        const inner = preloader.querySelector<HTMLElement>(".preloader__inner");
        const countEl = preloader.querySelector<HTMLElement>(".preloader__count");

        const finish = () => {
          try {
            sessionStorage.setItem("wikiumk:loaded", "1");
          } catch {}
          root.classList.remove("is-preloading");
          resolve();
        };

        if (!grid || !inner || !countEl) {
          finish();
          return;
        }

        const state = { val: 0 };
        let settled = false;
        const safety = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            finish();
          }
        }, 3500);

        const tl = gsap.timeline();
        tl.to(state, {
          val: 92,
          duration: 0.72,
          ease: "power2.out",
          onUpdate: () => {
            countEl.textContent = String(Math.round(state.val)).padStart(2, "0");
          },
        });

        Promise.all([
          tl.then(),
          document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
        ]).then(() => {
          if (settled) return;
          gsap.to(state, {
            val: 100,
            duration: 0.22,
            ease: "power1.out",
            onUpdate: () => {
              countEl.textContent = String(Math.round(state.val)).padStart(2, "0");
            },
            onComplete: () => {
              if (settled) return;
              settled = true;
              window.clearTimeout(safety);
              try {
                sessionStorage.setItem("wikiumk:loaded", "1");
              } catch {}

              const { cols, rows, cell } = computeTransitionGrid(innerWidth, innerHeight);
              const total = cols * rows;
              grid.style.gridTemplateColumns = `repeat(${cols}, ${cell}px)`;
              grid.style.gridTemplateRows = `repeat(${rows}, ${cell}px)`;
              const frag = document.createDocumentFragment();
              const tiles: HTMLElement[] = [];
              for (let i = 0; i < total; i++) {
                const tile = document.createElement("div");
                tile.className = "preloader__tile";
                frag.appendChild(tile);
                tiles.push(tile);
              }
              grid.replaceChildren(frag);
              if (bg) bg.style.opacity = "0";

              // Sinkronkan terbukanya grid ubin dengan intro hero tepat saat tirai mulai tersingkap.
              resolve();

              const order = shuffleIndices(total);
              const step = total > 1 ? 0.22 / (total - 1) : 0;
              const exitTl = gsap.timeline({
                onComplete: () => {
                  root.classList.remove("is-preloading");
                },
              });
              exitTl.to(inner, { y: -16, opacity: 0, duration: 0.24, ease: "power2.in" }, 0);
              order.forEach((idx, pos) => {
                exitTl.to(
                  tiles[idx],
                  { opacity: 0, duration: 0.1, ease: "power1.inOut" },
                  0.06 + pos * step,
                );
              });
            },
          });
        });
      });
    } else {
      root.classList.remove("is-preloading");
    }
  }

  const COVER_TOTAL = 0.25;
  const COVER_TILE = 0.1;
  const REVEAL_TOTAL = 0.25;
  const REVEAL_TILE = 0.1;
  const PROGRESS_DELAY = 1000;
  const RAMP_DURATION = 1500;
  let activeTransitionTl: gsap.core.Timeline | null = null;
  let progressTimer: ReturnType<typeof setTimeout> | null = null;
  let progressRaf = 0;
  let progressGen = 0;

  const stopProgress = (c: HTMLElement) => {
    progressGen += 1;
    if (progressTimer) {
      clearTimeout(progressTimer);
      progressTimer = null;
    }
    if (progressRaf) {
      cancelAnimationFrame(progressRaf);
      progressRaf = 0;
    }
    const el = c.querySelector<HTMLElement>(".curtain__progress");
    if (el) {
      el.style.display = "none";
      el.textContent = "0";
    }
  };

  const startProgress = (c: HTMLElement, gen: number) => {
    progressTimer = setTimeout(() => {
      if (progressGen !== gen) return;
      const el = c.querySelector<HTMLElement>(".curtain__progress");
      if (!el) return;
      el.style.display = "flex";
      el.textContent = "0";
      const start = Date.now();
      const tick = () => {
        if (progressGen !== gen) return;
        const elapsed = Date.now() - start;
        const val = Math.min(99, Math.floor((elapsed / RAMP_DURATION) * 99));
        el.textContent = String(val);
        if (val < 99) {
          progressRaf = requestAnimationFrame(tick);
        }
      };
      progressRaf = requestAnimationFrame(tick);
    }, PROGRESS_DELAY);
  };

  // Transisi grid ubin acak ala dxnz-id/porto dengan warna tirai arsitektural (--curtain) dan penghitung angka bila pemuatan tertunda.
  setTransition({
    leave: (c) => {
      const panel = c.querySelector<HTMLElement>(".curtain__panel");
      if (!panel) return gsap.timeline();
      activeTransitionTl?.kill();
      stopProgress(c);
      const gen = progressGen;

      const { cols, rows, cell } = computeTransitionGrid(innerWidth, innerHeight);
      const total = cols * rows;
      panel.style.gridTemplateColumns = `repeat(${cols}, ${cell}px)`;
      panel.style.gridTemplateRows = `repeat(${rows}, ${cell}px)`;

      const frag = document.createDocumentFragment();
      const tiles: HTMLElement[] = [];
      for (let i = 0; i < total; i++) {
        const tile = document.createElement("div");
        tile.className = "curtain__tile";
        frag.appendChild(tile);
        tiles.push(tile);
      }
      panel.replaceChildren(frag);

      const coverOrder = shuffleIndices(total);
      const coverEach = total > 1 ? (COVER_TOTAL - COVER_TILE) / (total - 1) : 0;
      const tl = gsap.timeline().set(c, { autoAlpha: 1 });
      coverOrder.forEach((tileIdx, pos) => {
        tl.fromTo(
          tiles[tileIdx],
          { opacity: 0 },
          { opacity: 1, duration: COVER_TILE, ease: "power1.out" },
          pos * coverEach,
        );
      });
      tl.eventCallback("onComplete", () => startProgress(c, gen));
      activeTransitionTl = tl;
      return tl;
    },
    enter: (c) => {
      const panel = c.querySelector<HTMLElement>(".curtain__panel");
      stopProgress(c);
      if (!panel) return gsap.timeline().set(c, { autoAlpha: 0 });
      activeTransitionTl?.kill();

      const tiles = Array.from(panel.children) as HTMLElement[];
      if (!tiles.length) return gsap.timeline().set(c, { autoAlpha: 0 });

      const order = shuffleIndices(tiles.length);
      const staggerEach = tiles.length > 1 ? (REVEAL_TOTAL - REVEAL_TILE) / (tiles.length - 1) : 0;
      const tl = gsap.timeline();
      order.forEach((tileIdx, pos) => {
        tl.to(
          tiles[tileIdx],
          { opacity: 0, duration: REVEAL_TILE, ease: "power1.inOut" },
          pos * staggerEach,
        );
      });
      tl.set(c, { autoAlpha: 0 });
      activeTransitionTl = tl;
      return tl;
    },
  });

  // Gerak halus pada tombol primer dari sisi datangnya kursor melalui delegasi DOM.
  onPage(() => {
    if (isTouch() || prefersReducedMotion()) return;
    const openBtns = new Set<HTMLElement>();
    const hovered = new WeakSet<HTMLElement>();
    const focused = new WeakSet<HTMLElement>();
    const lastAt = new WeakMap<HTMLElement, string>();
    const pick = (e: Event) => (e.target as Element | null)?.closest<HTMLElement>("[data-fill]") ?? null;
    const left = (btn: HTMLElement, rel: EventTarget | null) => !(rel instanceof Node && btn.contains(rel));
    const centerPx = (btn: HTMLElement) => {
      const r = btn.getBoundingClientRect();
      return `${r.width / 2}px ${r.height / 2}px`;
    };
    const from = (btn: HTMLElement, e: PointerEvent) => {
      const r = btn.getBoundingClientRect();
      return `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    };
    const open = (btn: HTMLElement, at: string) => {
      if ((btn as HTMLButtonElement).disabled) return;
      const fill = btn.querySelector<HTMLElement>(".btn-fill-bg");
      if (!fill) return;
      if (!openBtns.has(btn)) gsap.set(fill, { clipPath: `circle(0% at ${at})` });
      openBtns.add(btn);
      lastAt.set(btn, at);
      btn.classList.add("is-filled");
      gsap.to(fill, {
        clipPath: `circle(155% at ${at})`,
        duration: 0.48,
        ease: ease.soft,
        overwrite: true,
      });
    };
    const close = (btn: HTMLElement, at: string) => {
      if (hovered.has(btn) || focused.has(btn)) return;
      const fill = btn.querySelector<HTMLElement>(".btn-fill-bg");
      if (!fill) return;
      btn.classList.remove("is-filled");
      // Saat fill sudah penuh (tidak sedang tween), pindahkan pusat ke titik keluar sebelum mengecil agar tidak melompat ke tengah.
      const targetAt = gsap.isTweening(fill) ? (lastAt.get(btn) ?? at) : at;
      if (!gsap.isTweening(fill)) {
        gsap.set(fill, { clipPath: `circle(155% at ${targetAt})` });
      }
      lastAt.set(btn, targetAt);
      gsap.to(fill, {
        clipPath: `circle(0% at ${targetAt})`,
        duration: 0.4,
        ease: ease.soft,
        overwrite: true,
        onComplete: () => {
          if (!hovered.has(btn) && !focused.has(btn)) openBtns.delete(btn);
        },
      });
    };
    const sweepStale = () => {
      for (const btn of openBtns) {
        if (!btn.classList.contains("is-filled")) continue;
        if ((btn as HTMLButtonElement).disabled || (!btn.matches(":hover") && !btn.matches(":focus-visible"))) {
          hovered.delete(btn);
          focused.delete(btn);
          close(btn, lastAt.get(btn) ?? centerPx(btn));
        }
      }
    };
    const onOver = (e: PointerEvent) => {
      sweepStale();
      const btn = pick(e);
      if (btn && left(btn, e.relatedTarget)) {
        hovered.add(btn);
        open(btn, from(btn, e));
      }
    };
    const onOut = (e: PointerEvent) => {
      const btn = pick(e);
      if (btn && left(btn, e.relatedTarget)) {
        hovered.delete(btn);
        close(btn, from(btn, e));
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      sweepStale();
      const btn = pick(e);
      if (btn && btn.matches(":focus-visible") && left(btn, e.relatedTarget)) {
        focused.add(btn);
        open(btn, centerPx(btn));
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      const btn = pick(e);
      if (btn && left(btn, e.relatedTarget)) {
        focused.delete(btn);
        close(btn, lastAt.get(btn) ?? centerPx(btn));
      }
    };
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  });

  // Umpan balik tekan-tahan-geser pada kartu dan baris daftar dengan pegas GSAP tanpa mengganggu scroll vertikal.
  onPage(() => {
    if (prefersReducedMotion()) return;
    let activeItem: HTMLElement | null = null;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let scrolling = false;

    const releaseItem = (el: HTMLElement | null) => {
      if (!el) return;
      delete el.dataset.pressed;
      gsap.to(el, {
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.36,
        ease: "back.out(1.7)",
        overwrite: "auto",
        clearProps: "transform",
      });
    };

    const pressItem = (el: HTMLElement) => {
      el.dataset.pressed = "true";
      const isRow = el.dataset.touchItem === "row";
      gsap.to(el, {
        scale: isRow ? 0.99 : 0.972,
        duration: 0.16,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const setPressed = (next: HTMLElement | null) => {
      if (activeItem === next) return;
      releaseItem(activeItem);
      activeItem = next;
      if (activeItem) pressItem(activeItem);
    };

    const clear = () => {
      pointerId = null;
      scrolling = false;
      setPressed(null);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      const item = (e.target as Element | null)?.closest<HTMLElement>("[data-touch-item]") ?? null;
      if (!item) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      scrolling = false;
      setPressed(item);
    };

    const onMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId || scrolling) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
        scrolling = true;
        setPressed(null);
        return;
      }
      if (activeItem) {
        const isRow = activeItem.dataset.touchItem === "row";
        const mx = Math.max(-10, Math.min(10, dx * 0.14));
        const my = isRow ? 0 : Math.max(-7, Math.min(7, dy * 0.12));
        gsap.to(activeItem, {
          x: mx,
          y: my,
          duration: 0.12,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
      if (Math.hypot(dx, dy) > 12) {
        const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-touch-item]") ?? null;
        if (under && under !== activeItem) {
          startX = e.clientX;
          startY = e.clientY;
          setPressed(under);
        } else if (!under) {
          setPressed(null);
        }
      }
    };

    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup", clear, { passive: true });
    document.addEventListener("pointercancel", clear, { passive: true });
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      clear();
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", clear);
      document.removeEventListener("pointercancel", clear);
      window.removeEventListener("scroll", clear);
    };
  });

  // Kanvas ilustrasi utama bernapas sangat pelan saat diam dan berhenti ketika di luar layar.
  onPage(() => {
    if (prefersReducedMotion()) return;
    const stage = document.querySelector<HTMLElement>("[data-idle-canvas]");
    if (!stage) return;

    const aim = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const touch = isTouch();
    const setX = gsap.quickSetter(stage, "x", "px");
    const setY = gsap.quickSetter(stage, "y", "px");
    const setScale = gsap.quickSetter(stage, "scale");
    let running = false;

    let offScroll: (() => void) | undefined;
    const onMove = (e: PointerEvent) => {
      if (!running) return;
      aim.x = (e.clientX / innerWidth - 0.5) * 14;
      aim.y = (e.clientY / innerHeight - 0.5) * 10;
    };

    if (touch) {
      offScroll = onScroll(({ velocity }) => {
        if (running) aim.y = gsap.utils.clamp(-8, 8, velocity * 0.15);
      });
    } else {
      addEventListener("pointermove", onMove, { passive: true });
    }

    const tick = (t: number) => {
      const r = gsap.ticker.deltaRatio();
      if (touch) aim.y *= Math.pow(0.92, r);
      const k = 1 - Math.pow(0.94, r);
      cur.x += (aim.x - cur.x) * k;
      cur.y += (aim.y - cur.y) * k;
      const breath = Math.sin(t * 0.45) * 3;
      const scale = 1.025 + Math.cos(t * 0.32) * 0.004;
      setX(Math.round((cur.x + breath) * 100) / 100);
      setY(Math.round(cur.y * 100) / 100);
      setScale(Math.round(scale * 10000) / 10000);
    };

    const start = () => {
      if (running) return;
      running = true;
      gsap.ticker.add(tick);
    };
    const stop = () => {
      if (!running) return;
      running = false;
      gsap.ticker.remove(tick);
    };

    const st = ScrollTrigger.create({
      trigger: stage,
      onToggle: (self) => {
        if (self.isActive) start();
        else stop();
      },
    });
    if (st.isActive) start();

    return () => {
      stop();
      st.kill();
      if (!touch) removeEventListener("pointermove", onMove);
      offScroll?.();
    };
  });

  return preloaderPromise;
}
