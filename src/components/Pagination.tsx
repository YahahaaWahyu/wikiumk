import Link from "next/link";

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
  // Dipakai saat satu halaman memuat dua paginasi supaya landmarknya tak kembar.
  label?: string;
}) {
  if (totalPages <= 1) return null;

  const numbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav aria-label={label} className="flex items-center justify-center gap-2">
      <PageLink
        enabled={page > 1}
        href={page > 1 && buildHref ? buildHref(shiftPage(page, -1)) : undefined}
        onClick={page > 1 && onPage ? () => onPage(shiftPage(page, -1)) : undefined}
        label="Halaman sebelumnya"
      >
        ‹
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
        ›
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
    "flex h-8 w-8 items-center justify-center rounded-lg border text-[13px]",
    current
      ? "border-dark bg-dark text-paper"
      : enabled
        ? "border-line bg-paper text-ink"
        : "border-line bg-paper text-muted",
  ].join(" ");

  if (!enabled || (!href && !onClick)) {
    // Tombol sungguhan yang disabled, supaya pembaca layar menyebut statusnya
    // dan panahnya tak hilang seperti lingkaran kosong.
    return (
      <button
        type="button"
        disabled
        aria-label={label}
        className={`${classes} cursor-not-allowed opacity-60`}
      >
        {children}
      </button>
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
    <Link href={href!} aria-label={label} aria-current={current ? "page" : undefined} className={classes}>
      {children}
    </Link>
  );
}
