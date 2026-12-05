export function BrandMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="3"
        y="5"
        width="16"
        height="22"
        rx="4.5"
        stroke="currentColor"
        strokeWidth="2.1"
      />
      <path
        d="M13 10.5C13 8.01472 15.0147 6 17.5 6H24.5C26.9853 6 29 8.01472 29 10.5V22.5C29 24.9853 26.9853 27 24.5 27H17.5"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="21.5" cy="13.5" r="2.2" fill="var(--brand-ink)" />
    </svg>
  );
}
