import Image from "next/image";

export function BrandLogo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/brand/logo.jpg"
        alt="Satish Oils"
        width={size}
        height={size}
        className="rounded-sm object-contain"
        priority
      />
      <span className="font-display text-xl font-semibold tracking-tight text-light-primary">Satish Oils</span>
    </span>
  );
}
