"use client";

import { useRef, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";

const themeListeners = new Set<() => void>();

function subscribeTheme(callback: () => void) {
  themeListeners.add(callback);
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => {
    themeListeners.delete(callback);
    observer.disconnect();
  };
}

function getThemeSnapshot(): boolean {
  return document.documentElement.classList.contains("dark");
}

function getServerThemeSnapshot(): null {
  return null;
}

export function useTheme() {
  const activeTransitionRef = useRef<ViewTransition | null>(null);
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  function applyTheme(next: boolean) {
    document.documentElement.classList.toggle("dark", next);
    for (const listener of themeListeners) listener();
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Abaikan kegagalan penyimpanan lokal pada mode privat
    }
  }

  async function toggle() {
    const next = !dark;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!document.startViewTransition || reducedMotion) {
      applyTheme(next);
      return;
    }

    document.documentElement.dataset.themeSwitching = "1";

    try {
      activeTransitionRef.current?.skipTransition();
    } catch {
      // Abaikan transisi sebelumnya bila sudah selesai
    }

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        applyTheme(next);
      });
    });
    activeTransitionRef.current = transition;
    transition.finished.catch(() => {}).finally(() => {
      if (activeTransitionRef.current === transition) {
        activeTransitionRef.current = null;
        delete document.documentElement.dataset.themeSwitching;
      }
    });

    try {
      await transition.ready;
    } catch {
      if (activeTransitionRef.current === transition) {
        activeTransitionRef.current = null;
        delete document.documentElement.dataset.themeSwitching;
      }
      return;
    }

    document.documentElement.animate(
      {
        opacity: [0, 1],
      },
      {
        duration: 240,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        pseudoElement: "::view-transition-new(root)",
      },
    );
  }

  return { dark, toggle };
}

export default function ThemeToggle() {
  const { dark, toggle } = useTheme();

  if (dark === null) {
    return <span aria-hidden="true" className="inline-block h-9 w-9 shrink-0 rounded-xl" />;
  }

  return (
    <Tooltip content={dark ? "Mode terang" : "Mode gelap"} side="bottom">
      <button
        type="button"
        onClick={toggle}
        aria-label={dark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
        className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-line bg-surface/75 text-ink transition-[background-color,border-color,transform] duration-150 hover:border-line-strong hover:bg-fill active:scale-[0.97] md:h-9 md:w-9"
      >
        {dark ? (
          <Sun
            size={17}
            strokeWidth={1.6}
            aria-hidden="true"
            className="transition-transform duration-150 group-hover:rotate-12"
          />
        ) : (
          <Moon
            size={17}
            strokeWidth={1.6}
            aria-hidden="true"
            className="transition-transform duration-150 group-hover:-rotate-12"
          />
        )}
      </button>
    </Tooltip>
  );
}
