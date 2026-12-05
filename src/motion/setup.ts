"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ease, isTouch, onPage, onScroll, prefersReducedMotion, setTransition } from "@/engine";

gsap.registerPlugin(ScrollTrigger);

export function setupMotion() {
  let point = { x: innerWidth / 2, y: innerHeight / 2 };
  addEventListener(
    "pointerdown",
    (e) => {
      point = { x: e.clientX, y: e.clientY };
    },
    { passive: true },
  );

  // Transisi iris dari titik klik menjaga konteks visual antar halaman tanpa terasa lambat.
  setTransition({
    leave: (c) => {
      const panel = c.querySelector<HTMLElement>(".curtain__panel");
      if (!panel) return gsap.timeline();
      return gsap
        .timeline()
        .set(c, { autoAlpha: 1 })
        .set(panel, { yPercent: 0 })
        .fromTo(
          panel,
          { clipPath: `circle(0% at ${point.x}px ${point.y}px)` },
          {
            clipPath: `circle(155% at ${point.x}px ${point.y}px)`,
            duration: 0.42,
            ease: ease.inOut,
          },
        );
    },
    enter: (c) => {
      const panel = c.querySelector<HTMLElement>(".curtain__panel");
      if (!panel) return gsap.timeline().set(c, { autoAlpha: 0 });
      return gsap
        .timeline()
        .to(panel, {
          clipPath: "circle(0% at 50% 50%)",
          duration: 0.48,
          ease: ease.inOut,
        })
        .set(c, { autoAlpha: 0 });
    },
  });

  // Gerak halus pada tombol primer dari sisi datangnya kursor.
  onPage(() => {
    if (isTouch() || prefersReducedMotion()) return;
    const offs: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>("[data-fill]").forEach((btn) => {
      const fill = btn.querySelector<HTMLElement>(".btn-fill-bg");
      if (!fill) return;
      const from = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        return `${e.clientX - r.left}px ${e.clientY - r.top}px`;
      };
      let closed = true;
      const open = (at: string) => {
        if (closed) gsap.set(fill, { clipPath: `circle(0% at ${at})` });
        closed = false;
        btn.classList.add("is-filled");
        gsap.to(fill, {
          clipPath: `circle(155% at ${at})`,
          duration: 0.48,
          ease: ease.soft,
          overwrite: true,
        });
      };
      const close = (at: string) => {
        btn.classList.remove("is-filled");
        gsap.to(fill, {
          clipPath: `circle(0% at ${at})`,
          duration: 0.4,
          ease: ease.soft,
          overwrite: true,
          onComplete: () => {
            closed = true;
          },
        });
      };
      const onEnter = (e: PointerEvent) => open(from(e));
      const onLeave = (e: PointerEvent) => close(from(e));
      const onFocus = () => {
        if (btn.matches(":focus-visible")) open("50% 50%");
      };
      const onBlur = () => close("50% 50%");
      btn.addEventListener("pointerenter", onEnter);
      btn.addEventListener("pointerleave", onLeave);
      btn.addEventListener("focus", onFocus);
      btn.addEventListener("blur", onBlur);
      offs.push(() => {
        btn.removeEventListener("pointerenter", onEnter);
        btn.removeEventListener("pointerleave", onLeave);
        btn.removeEventListener("focus", onFocus);
        btn.removeEventListener("blur", onBlur);
      });
    });
    return () => offs.forEach((fn) => fn());
  });

  // Kanvas ilustrasi utama bernapas sangat pelan saat diam dan berhenti ketika di luar layar.
  onPage(() => {
    if (prefersReducedMotion()) return;
    const stage = document.querySelector<HTMLElement>("[data-idle-canvas]");
    if (!stage) return;

    const aim = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const touch = isTouch();

    let offScroll: (() => void) | undefined;
    const onMove = (e: PointerEvent) => {
      aim.x = (e.clientX / innerWidth - 0.5) * 14;
      aim.y = (e.clientY / innerHeight - 0.5) * 10;
    };

    if (touch) {
      offScroll = onScroll(({ velocity }) => {
        aim.y = gsap.utils.clamp(-8, 8, velocity * 0.15);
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
      stage.style.transform = `translate3d(${(cur.x + breath).toFixed(2)}px, ${cur.y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const st = ScrollTrigger.create({
      trigger: stage,
      onToggle: (self) => {
        if (self.isActive) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      },
    });
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      if (!touch) removeEventListener("pointermove", onMove);
      offScroll?.();
    };
  });
}
