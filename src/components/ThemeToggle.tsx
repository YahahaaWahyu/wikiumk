"use client";

import { useRef, useSyncExternalStore, type MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";

function subscribeTheme(callback: () => void) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

function getThemeSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerThemeSnapshot(): null {
  return null;
}

export default function ThemeToggle() {
  const activeTransitionRef = useRef<ViewTransition | null>(null);
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  function applyTheme(next: boolean) {
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Abaikan kegagalan penyimpanan lokal pada mode privat
    }
  }

  async function toggle(e: MouseEvent<HTMLButtonElement>) {
    const next = !dark;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || reducedMotion) {
      applyTheme(next);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    document.documentElement.classList.add("theme-switching");

    try {
      activeTransitionRef.current?.skipTransition();
    } catch {
      // Abaikan transisi sebelumnya bila sudah selesai
    }

    const transition = document.startViewTransition(() => {
      applyTheme(next);
    });
    activeTransitionRef.current = transition;
    transition.finished.catch(() => {}).finally(() => {
      if (activeTransitionRef.current === transition) {
        activeTransitionRef.current = null;
        document.documentElement.classList.remove("theme-switching");
      }
    });

    try {
      await transition.ready;
    } catch {
      if (activeTransitionRef.current === transition) {
        activeTransitionRef.current = null;
        document.documentElement.classList.remove("theme-switching");
      }
      return;
    }

    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 460,
        easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  }

  if (dark === null) {
    return <span aria-hidden="true" className="inline-block h-9 w-9 shrink-0 rounded-xl" />;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      title={dark ? "Mode terang" : "Mode gelap"}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface/75 text-ink transition-[background-color,border-color,transform] duration-150 hover:scale-[1.04] hover:border-line-strong hover:bg-fill active:scale-[0.97]"
    >
      {dark ? (
        <Sun size={17} strokeWidth={1.6} aria-hidden="true" />
      ) : (
        <Moon size={17} strokeWidth={1.6} aria-hidden="true" />
      )}
    </button>
  );
}
