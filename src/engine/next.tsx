"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { boot, cleanup, enter, leave, onPage, type PageFn } from "./index";

export function Engine({ setup }: { setup?: () => void | Promise<void> }) {
  const router = useRouter();
  const pathname = usePathname();
  const mode = useRef<"idle" | "push" | "pop">("idle");
  const first = useRef(true);
  const safetyTimer = useRef<number | null>(null);
  const safetyFired = useRef(false);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    let raf = 0;
    let cancelled = false;
    const deadline = performance.now() + 1500;

    const hasFiber = (el: Element | null) =>
      !!el && Object.keys(el).some((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactProps$"));

    // Tunggu seluruh node animasi di dalam #main selesai terhidrasi sebelum GSAP menyentuh DOM.
    const waitAndBoot = () => {
      if (cancelled) return;
      const nodes = Array.from(
        document.querySelectorAll("#main [data-idle-canvas], #main [data-split], #main [data-reveal], #main > *"),
      );
      const allReady = nodes.length > 0 && nodes.every((el) => hasFiber(el));
      if (allReady || performance.now() >= deadline) {
        raf = requestAnimationFrame(() => {
          if (!cancelled) boot(setup);
        });
        return;
      }
      raf = requestAnimationFrame(waitAndBoot);
    };

    raf = requestAnimationFrame(waitAndBoot);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onClick = async (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const a = (e.target as Element | null)?.closest("a");
      if (
        !a ||
        (a.target && a.target !== "_self") ||
        a.hasAttribute("download") ||
        a.hasAttribute("data-no-transition")
      ) {
        return;
      }
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      e.preventDefault();
      if (mode.current !== "idle") return;
      mode.current = "push";
      safetyFired.current = false;
      const href = url.pathname + url.search + url.hash;
      router.prefetch(href);
      await leave();
      cleanup();
      router.push(href, { scroll: false });

      if (safetyTimer.current) window.clearTimeout(safetyTimer.current);
      safetyTimer.current = window.setTimeout(() => {
        if (mode.current === "push") {
          mode.current = "idle";
          safetyFired.current = true;
          enter({ transition: true, scrollTop: false });
        }
      }, 1800);
    };

    const onPop = () => {
      // Mundur antar entri hash tidak mengubah pathname, jadi efek pemanggilan
      // tidak jalan. Tanpa guard ini mode tersangkut di "pop" sampai selamanya.
      if (location.pathname === lastPath.current) {
        mode.current = "idle";
        return;
      }
      mode.current = "pop";
      safetyFired.current = false;
      cleanup();
    };

    document.addEventListener("click", onClick, true);
    addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      removeEventListener("popstate", onPop);
      if (safetyTimer.current) window.clearTimeout(safetyTimer.current);
    };
  }, [router]);

  useEffect(() => {
    // Dipakai location.pathname supaya formatnya persis sama dengan yang dibaca
    // onPop, apa pun normalisasi yang dilakukan router.
    lastPath.current = location.pathname;
    if (first.current) {
      first.current = false;
      return;
    }
    if (safetyTimer.current) {
      window.clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
    const pop = mode.current === "pop";
    // Safety sudah mengangkat tirai lebih dulu, jadi isi baru cukup dipasang
    // tanpa memutar animasi tirai untuk kedua kalinya.
    const reused = safetyFired.current;
    safetyFired.current = false;
    mode.current = "idle";
    enter({ transition: !pop && !reused, scrollTop: !pop });
  }, [pathname]);

  return null;
}

export function usePage(fn: PageFn) {
  useEffect(() => {
    return onPage(fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
