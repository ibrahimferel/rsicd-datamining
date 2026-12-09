import Link from "next/link";
import type { ReactNode } from "react";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 md:px-8 ${className}`}>{children}</div>;
}

type Variant = "primary" | "soft" | "glass" | "outline" | "dark";

const VARIANT: Record<Variant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-strong",
  soft: "bg-accent-soft text-accent-strong hover:bg-[#dcefdf]",
  glass: "bg-white/20 text-white ring-1 ring-white/40 backdrop-blur-md hover:bg-white/30",
  outline: "bg-surface text-accent-strong ring-1 ring-line hover:ring-accent/40",
  dark: "bg-[#0f3d22] text-white hover:bg-[#0b2f1a]",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  external?: boolean;
}) {
  const cls = `inline-flex items-center justify-center whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 active:scale-[0.98] ${VARIANT[variant]} ${className}`;
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

export function SectionHeading({
  title,
  icon,
  lead,
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  icon?: ReactNode;
  lead?: string;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl ${className}`}>
      <h2 className="flex items-center gap-2.5 text-[1.85rem] md:text-[2.25rem]">
        {title}
        {icon && <span className="text-accent">{icon}</span>}
      </h2>
      {lead && <p className="mt-3 text-[1.05rem] font-light leading-relaxed text-muted">{lead}</p>}
    </div>
  );
}

/** Kartu putih bergaris tipis. */
export function Bezel({
  children,
  className = "",
  innerClassName = "",
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <div className={`rounded-[var(--radius-card)] bg-surface ring-1 ring-line shadow-soft ${className}`}>
      <div className={`h-full ${innerClassName}`}>{children}</div>
    </div>
  );
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-inner)] bg-accent-soft p-5 text-sm text-ink">
      <p className="mb-1 font-medium text-accent-strong">{title}</p>
      <div className="space-y-2 text-ink/85">{children}</div>
    </div>
  );
}

export function DummyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-warm/60 bg-warm/5 px-4 py-3 text-sm text-ink/80">
      <span className="font-medium text-warm">Data contoh. </span>
      {children}
    </p>
  );
}
