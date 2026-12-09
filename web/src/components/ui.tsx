import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-5 md:px-8 ${className}`}>{children}</div>;
}

type Variant = "primary" | "dark" | "ghost";

const VARIANT: Record<Variant, { base: string; circle: string }> = {
  primary: { base: "bg-accent text-on-accent", circle: "bg-white/20" },
  dark: { base: "bg-ink text-bg", circle: "bg-white/15" },
  ghost: { base: "bg-transparent text-ink ring-1 ring-line hover:bg-surface", circle: "bg-ink/5" },
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = true,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  arrow?: boolean;
  className?: string;
}) {
  const v = VARIANT[variant];
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-3 whitespace-nowrap rounded-full py-2 pl-6 ${arrow ? "pr-2" : "pr-6"} text-[0.95rem] font-semibold transition-all duration-500 ease-heavy active:scale-[0.98] ${v.base} ${className}`}
    >
      {children}
      {arrow && (
        <span
          className={`flex size-9 items-center justify-center rounded-full transition-transform duration-500 ease-heavy group-hover:translate-x-0.5 group-hover:-translate-y-px group-hover:scale-105 ${v.circle}`}
        >
          <ArrowUpRight size={18} weight="bold" aria-hidden />
        </span>
      )}
    </Link>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  lead?: string;
  className?: string;
}) {
  return (
    <div className={`max-w-2xl ${className}`}>
      {eyebrow && (
        <p className="mb-4 inline-block rounded-full bg-accent-soft px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-accent-strong">
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl md:text-5xl">{title}</h2>
      {lead && <p className="mt-5 max-w-xl text-lg text-muted">{lead}</p>}
    </div>
  );
}

/** Cangkang ganda: wadah luar tipis, isi dalam dengan sudut konsentris. */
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
    <div className={`rounded-[2rem] bg-ink/[0.04] p-1.5 ring-1 ring-line ${className}`}>
      <div className={`h-full rounded-[calc(2rem-0.375rem)] bg-surface shadow-soft ${innerClassName}`}>{children}</div>
    </div>
  );
}

export function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-inner)] bg-accent-soft p-5 text-sm text-ink">
      <p className="mb-1 font-semibold text-accent-strong">{title}</p>
      <div className="space-y-2 text-ink/85">{children}</div>
    </div>
  );
}

export function DummyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-warm/60 bg-warm/5 px-4 py-3 text-sm text-ink/80">
      <span className="font-semibold text-warm">Data contoh. </span>
      {children}
    </p>
  );
}
