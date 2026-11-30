"use client";

import { useEffect } from "react";
import { Check, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
  duration?: number;
}

export default function Toast({
  message,
  type = "success",
  onClose,
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  const bg: Record<ToastType, string> = {
    success: "bg-dark text-paper",
    error: "bg-dark text-paper",
    info: "bg-chrome text-ink border border-line",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-xl px-5 py-3 text-[13px] shadow-md ${bg[type]}`}
    >
      {type === "success" && <Check size={18} strokeWidth={1.5} aria-hidden />}
      <span>{message}</span>
      <button
        onClick={onClose}
        className="ml-1 opacity-60 hover:opacity-100 transition-opacity"
        aria-label="Tutup notifikasi"
      >
        <X size={18} strokeWidth={1.5} aria-hidden />
      </button>
    </div>
  );
}

