import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  totalPages,
  buildHref,
  onPage,
  label = "Halaman",
}: {
  page: number;
  totalPages: number;
  buildHref?: (page: number) => string;
  onPage?: (page: number) => void;
  label?: string;
}) {
  if (totalPages <= 1) return null;

  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-center gap-1.5">
      <PageLink
        enabled={page > 1}
        href={page > 1 && buildHref ? buildHref(shiftPage(page, -1)) : undefined}
        onClick={page > 1 && onPage ? () => onPage(shiftPage(page, -1)) : undefined}
        label="Halaman sebelumnya"
      >
        <ChevronLeft size={16} strokeWidth={1.6} aria-hidden="true" />
      </PageLink>

      {numbers.map((n) => (
        <PageLink
          key={n}
          enabled
          href={buildHref ? buildHref(n) : undefined}
          onClick={onPage ? () => onPage(n) : undefined}
          label={`Halaman ${n}`}
          current={n === page}
        >
          {n}
        </PageLink>
      ))}

      <PageLink
        enabled={page < totalPages}
        href={page < totalPages && buildHref ? buildHref(shiftPage(page, 1)) : undefined}
        onClick={page < totalPages && onPage ? () => onPage(shiftPage(page, 1)) : undefined}
        label="Halaman berikutnya"
      >
        <ChevronRight size={16} strokeWidth={1.6} aria-hidden="true" />
      </PageLink>
    </nav>
  );
}

function shiftPage(page: number, delta: number) {
  return Math.max(1, page + delta);
}

function PageLink({
  href,
  onClick,
  enabled,
  current,
  label,
  children,
}: {
  href?: string;
  onClick?: () => void;
  enabled: boolean;
  current?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const classes = [
    "flex h-9 min-w-9 items-center justify-center rounded-xl border px-2 font-mono text-[13px] tabular-nums transition-[background-color,border-color,transform] duration-150",
    current
      ? "border-brand bg-brand font-medium text-white hover:-translate-y-px hover:bg-brand-hover"
      : enabled
        ? "border-line bg-surface text-ink hover:-translate-y-px hover:border-line-strong hover:bg-fill"
        : "border-line bg-chrome/60 text-muted",
  ].join(" ");

  if (!enabled || (!href && !onClick)) {
    return (
      <span
        role="link"
        aria-label={label}
        aria-disabled="true"
        className={`${classes} cursor-not-allowed opacity-45`}
      >
        {children}
      </span>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-current={current ? "page" : undefined}
        className={classes}
      >
        {children}
      </button>
    );
  }

  return (
    <Link
      href={href!}
      aria-label={label}
      aria-current={current ? "page" : undefined}
      className={classes}
    >
      {children}
    </Link>
  );
}
