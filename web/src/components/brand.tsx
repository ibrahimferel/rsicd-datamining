import Image from "next/image";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/brand/logo-symbol.png"
      alt=""
      width={size}
      height={Math.round(size * 1.14)}
      priority
      className="shrink-0"
    />
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-xl font-extrabold tracking-tight ${className}`}>
      <span className="text-accent">Terra</span>
      <span className="text-warm">Tutur</span>
    </span>
  );
}

export function BrandLockup() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={30} />
      <Wordmark />
    </span>
  );
}
