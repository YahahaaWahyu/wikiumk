"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export function Select({
  id,
  name,
  value,
  defaultValue = "",
  onValueChange,
  options,
  placeholder = "Pilih...",
  ariaLabel,
  className = "",
}: {
  id?: string;
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (next: string) => void;
  options: SelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = isControlled ? value : internalValue;

  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedOption = options.find((o) => o.value === currentValue);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function selectOption(opt: SelectOption) {
    if (opt.disabled) return;
    if (!isControlled) setInternalValue(opt.value);
    onValueChange?.(opt.value);
    setOpen(false);
    triggerRef.current?.focus();
  }

  function findNextEnabled(start: number, step: 1 | -1) {
    if (!options.length) return -1;
    let idx = start;
    for (let i = 0; i < options.length; i++) {
      idx = (idx + step + options.length) % options.length;
      if (!options[idx].disabled) return idx;
    }
    return -1;
  }

  function handleTriggerKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        const selectedIdx = options.findIndex((o) => o.value === currentValue && !o.disabled);
        setHighlighted(
          selectedIdx >= 0 ? selectedIdx : findNextEnabled(e.key === "ArrowDown" ? -1 : 0, e.key === "ArrowDown" ? 1 : -1),
        );
        setOpen(true);
        return;
      }
      setHighlighted((prev) => findNextEnabled(prev, e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" || e.key === " ") {
      if (open && highlighted >= 0 && options[highlighted]) {
        e.preventDefault();
        selectOption(options[highlighted]);
      }
    }
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={currentValue} />}
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel}
        onClick={() => {
          setOpen((prev) => {
            if (!prev) {
              const selectedIdx = options.findIndex((o) => o.value === currentValue && !o.disabled);
              setHighlighted(selectedIdx >= 0 ? selectedIdx : findNextEnabled(-1, 1));
            }
            return !prev;
          });
        }}
        onKeyDown={handleTriggerKeyDown}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border bg-surface px-4 text-left text-[14px] transition-colors duration-150 focus:outline-none ${
          open ? "border-brand" : "border-line-strong hover:border-ink/40 focus:border-brand"
        }`}
      >
        <span className={`truncate ${selectedOption ? "text-ink" : "text-muted"}`}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          size={16}
          strokeWidth={1.6}
          aria-hidden="true"
          className={`shrink-0 text-muted transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          className="panel-rise absolute left-0 top-full z-40 mt-2 max-h-60 w-full min-w-[180px] overflow-y-auto rounded-2xl border border-line bg-surface p-2 shadow-[var(--glass-shadow)]"
        >
          {options.map((opt, idx) => {
            const selected = opt.value === currentValue;
            const active = idx === highlighted;
            return (
              <button
                key={opt.value || "__empty"}
                type="button"
                role="option"
                aria-selected={selected}
                disabled={opt.disabled}
                onMouseEnter={() => setHighlighted(idx)}
                onClick={() => selectOption(opt)}
                className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-[13px] transition-colors duration-150 ${
                  opt.disabled
                    ? "cursor-not-allowed opacity-40"
                    : active || selected
                      ? "bg-fill/80 text-ink"
                      : "text-ink hover:bg-fill/80"
                } ${selected ? "font-medium" : "font-normal"}`}
              >
                <span className="truncate">{opt.label}</span>
                {selected && (
                  <Check
                    size={15}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 text-brand-ink"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
