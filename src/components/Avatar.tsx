import Image from "next/image";

export function Avatar({
  src,
  alt,
  className = "h-8 w-8 rounded-full",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={64}
        height={64}
        unoptimized
        className={`shrink-0 object-cover ${className}`}
      />
    );
  }

  return (
    <span
      role="img"
      aria-label={alt}
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden bg-chrome text-muted ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="h-full w-full"
      >
        <circle cx="32" cy="24" r="10" stroke="currentColor" strokeWidth="2.5" />
        <path
          d="M16 52C16 43.163 23.163 36 32 36C40.837 36 48 43.163 48 52"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
