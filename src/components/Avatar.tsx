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
  return (
    <Image
      src={src || "/images/avatar-default.svg"}
      alt={alt}
      width={64}
      height={64}
      unoptimized
      className={`shrink-0 object-cover ${className}`}
    />
  );
}
