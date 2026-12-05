import Image from "next/image";

export function BrandMark({ className = "h-7 w-auto" }: { className?: string }) {
  return (
    <>
      <Image
        src="/logo/logo-light.svg"
        alt=""
        width={94}
        height={36}
        unoptimized
        priority
        className={`block dark:hidden ${className}`}
      />
      <Image
        src="/logo/logo-dark.svg"
        alt=""
        width={94}
        height={36}
        unoptimized
        priority
        className={`hidden dark:block ${className}`}
      />
      <span className="sr-only">Wiki UMK</span>
    </>
  );
}
