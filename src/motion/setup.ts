"use client";

import { gsap } from "gsap";
import { ease, isTouch, INTRO_LEAD, onPage, prefersReducedMotion, setTransition } from "@/engine";

const LIFT_DURATION = 0.7;
const LIFT_STAGGER = 0.075;
const LIFT_TOTAL = LIFT_DURATION + LIFT_STAGGER;

function shuffleIndices(count: number) {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function computeTransitionGrid(width: number, height: number, targetSize = 128) {
  const safeW = Math.max(1, width);
  const safeH = Math.max(1, height);
  const cols = Math.max(1, Math.round(safeW / targetSize));
  const cell = safeW / cols;
  const rows = Math.max(1, Math.ceil(safeH / cell));
  return { cols, rows, cell };
}

function batchTiles(tiles: HTMLElement[], order: number[], batchCount = 10) {
  const batches: HTMLElement[][] = Array.from({ length: Math.min(batchCount, order.length) }, () => []);
  order.forEach((tileIdx, pos) => {
    batches[pos % batches.length].push(tiles[tileIdx]);
  });
  return batches;
}

export function setupMotion(): Promise<void> | void {
  const root = document.documentElement;
  const PROGRESS_DELAY = 1000;
  let preloaderPromise: Promise<void> | undefined;

  if (root.classList.contains("is-preloading")) {
    const preloader = document.getElementById("preloader");
    if (preloader && !prefersReducedMotion()) {
      preloaderPromise = new Promise<void>((resolve) => {
        const panels = Array.from(preloader.querySelectorAll<HTMLElement>(".preloader__panel"));
        const mark = preloader.querySelector<HTMLElement>(".preloader__mark");
        const countEl = preloader.querySelector<HTMLElement>(".preloader__count");

        const finish = () => {
          root.classList.remove("is-preloading");
          resolve();
        };

        if (!mark || !countEl || !panels.length) {
          finish();
          return;
        }

        let settled = false;
        const safety = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            finish();
          }
        }, 3500);

        const state = { val: 0 };
        // Angka cuma fallback saat pemuatan lewat ambang, sama seperti penghitung tirai.
        let countTask: Promise<void> | null = null;
        const fallbackTimer = window.setTimeout(() => {
          if (settled) return;
          countTask = new Promise<void>((done) => {
            countEl.style.display = "flex";
            // Cukup di mask tanpa digeser supaya teks tetap di dalam transisi.
            gsap.fromTo(
              countEl,
              { clipPath: "inset(100% 0% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5, ease: "expo.out" },
            );
            gsap.to(state, {
              val: 100,
              duration: 0.72,
              ease: "power2.out",
              onUpdate: () => {
                countEl.textContent = String(Math.round(state.val)).padStart(2, "0");
              },
              onComplete: done,
            });
          });
        }, PROGRESS_DELAY);

        const fontsReady = document.fonts
          ? document.fonts.ready.catch(() => {})
          : Promise.resolve();
        fontsReady.then(() => countTask ?? Promise.resolve()).then(() => {
          if (settled) return;
          window.clearTimeout(fallbackTimer);
          gsap.delayedCall(0.25, () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(safety);
            // Intro mulai sedikit sebelum pengangkatan habis supaya terasa menyambung.
            gsap.delayedCall(LIFT_TOTAL - INTRO_LEAD, () => resolve());
            gsap
              .timeline({ onComplete: finish })
              .to(
                [...panels, mark],
                {
                  clipPath: "inset(0% 0% 75% 0%)",
                  yPercent: -25,
                  duration: LIFT_DURATION,
                  ease: "expo.inOut",
                  stagger: { from: "end", each: LIFT_STAGGER },
                },
                0,
              );
          });
        });
      });
    } else {
      root.classList.remove("is-preloading");
    }
  }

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

  // Transisi wipe dua panel, aksen di belakang panel utama sehingga warna merek
  // tersingkap sejenak selama panel utama mengangkat.
  setTransition({
    leave: (c) => {
      const panels = Array.from(c.querySelectorAll<HTMLElement>(".curtain__panel"));
      if (!panels.length) return gsap.timeline().set(c, { autoAlpha: 1 });
      activeTransitionTl?.kill();
      stopProgress(c);
      const gen = progressGen;

      const tl = gsap.timeline({ onComplete: () => startProgress(c, gen) });
      tl.set(c, { autoAlpha: 1 }).fromTo(
        panels,
        { yPercent: 25, clipPath: "inset(75% 0% 0% 0%)" },
        {
          yPercent: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.6,
          ease: "expo.inOut",
          stagger: 0.075,
        },
      );
      activeTransitionTl = tl;
      return tl;
    },
    enter: (c) => {
      stopProgress(c);
      const panels = Array.from(c.querySelectorAll<HTMLElement>(".curtain__panel"));
      if (!panels.length) return gsap.timeline().set(c, { autoAlpha: 0 });
      activeTransitionTl?.kill();

      const tl = gsap.timeline();
      tl.to(panels, {
        yPercent: -25,
        clipPath: "inset(0% 0% 75% 0%)",
        duration: 0.6,
        ease: "expo.inOut",
        stagger: { from: "end", each: 0.075 },
      }).set(c, { autoAlpha: 0 });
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

  // Umpan balik tekan-tahan-geser pada kartu dan baris daftar lewat CSS compositor murni tanpa mengganggu scroll vertikal.
  onPage(() => {
    if (prefersReducedMotion()) return;
    let activeItem: HTMLElement | null = null;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let scrolling = false;

    const setPressed = (next: HTMLElement | null) => {
      if (activeItem === next) return;
      if (activeItem) delete activeItem.dataset.pressed;
      activeItem = next;
      if (activeItem) activeItem.dataset.pressed = "true";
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
      if (Math.hypot(dx, dy) > 10) {
        const under = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-touch-item]") ?? null;
        if (under !== activeItem) setPressed(under);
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

  // Paralaks ringan berbasis pointer pada desktop tanpa ticker 60fps terus-menerus.
  onPage(() => {
    if (isTouch() || prefersReducedMotion()) return;
    const stage = document.querySelector<HTMLElement>("[data-idle-canvas]");
    if (!stage) return;

    gsap.set(stage, { scale: 1.02 });
    const xTo = gsap.quickTo(stage, "x", { duration: 0.55, ease: "power2.out" });
    const yTo = gsap.quickTo(stage, "y", { duration: 0.55, ease: "power2.out" });
    const onMove = (e: PointerEvent) => {
      if (scrollY > innerHeight) return;
      xTo(((e.clientX / innerWidth - 0.5) * 14));
      yTo(((e.clientY / innerHeight - 0.5) * 10));
    };

    addEventListener("pointermove", onMove, { passive: true });
    return () => removeEventListener("pointermove", onMove);
  });

  return preloaderPromise;
}
