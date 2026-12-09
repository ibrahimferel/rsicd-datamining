import Image from "next/image";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <Image src="/brand/logo-symbol.png" alt="" width={size} height={Math.round(size * 1.14)} priority className="shrink-0" />
  );
}

export function Wordmark({ light = false, small = false, className = "" }: { light?: boolean; small?: boolean; className?: string }) {
  return (
    <span className={`font-display ${small ? "text-[0.95rem]" : "text-[1.3rem]"} font-semibold tracking-[-0.02em] ${className}`}>
      <span className={light ? "text-white" : "text-accent"}>Terra</span>
      <span className={light ? "text-white/85" : "text-warm"}>Tutur</span>
    </span>
  );
}

export function BrandLockup({ light = false, size = 28, small = false }: { light?: boolean; size?: number; small?: boolean }) {
  return (
    <span className="flex items-center gap-1.5">
      <LogoMark size={size} />
      <Wordmark light={light} small={small} />
    </span>
  );
}
