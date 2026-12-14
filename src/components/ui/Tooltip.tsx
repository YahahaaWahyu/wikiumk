"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export function Tooltip({
  content,
  children,
  side = "bottom",
  disabled = false,
  className = "inline-flex",
}: {
  content?: string | null;
  children: ReactNode;
  side?: "top" | "bottom";
  disabled?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const id = useId();
  const visible = open && !disabled && Boolean(content);

  function clearTimer() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  useEffect(() => clearTimer, []);

  function handleMouseEnter() {
    if (disabled || !content) return;
    clearTimer();
    timerRef.current = window.setTimeout(() => setOpen(true), 280);
  }

  function handleMouseLeave() {
    clearTimer();
    setOpen(false);
  }

  if (!content) {
    return <>{children}</>;
  }

  return (
    <span
      className={`relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={() => {
        if (!disabled) setOpen(true);
      }}
      onBlur={() => {
        clearTimer();
        setOpen(false);
      }}
      aria-describedby={visible ? id : undefined}
    >
      {children}
      <span
        id={id}
        role="tooltip"
        aria-hidden={!visible}
        className={`pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-[12px] font-medium text-paper shadow-sm transition-[opacity,transform] duration-150 ${
          side === "top" ? "bottom-full mb-2" : "top-full mt-2"
        } ${
          visible
            ? "translate-y-0 opacity-100"
            : side === "top"
              ? "translate-y-1 opacity-0"
              : "-translate-y-1 opacity-0"
        }`}
      >
        {content}
      </span>
    </span>
  );
}
