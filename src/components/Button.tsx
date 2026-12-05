import Link from "next/link";

export default function Button({
  href,
  variant = "primary",
  width,
  type = "button",
  children,
}: {
  href?: string;
  variant?: "primary" | "secondary";
  width?: number;
  type?: "button" | "submit";
  children: React.ReactNode;
}) {
  const classes = [
    "inline-flex h-11 items-center justify-center rounded-xl px-5 text-[14px] font-medium transition-colors duration-150",
    variant === "primary"
      ? "bg-brand text-white hover:bg-brand-hover"
      : "border border-line bg-chrome text-ink hover:bg-fill",
  ].join(" ");

  const style = width ? { width } : undefined;

  if (href) {
    return (
      <Link href={href} className={classes} style={style}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} style={style}>
      {children}
    </button>
  );
}
