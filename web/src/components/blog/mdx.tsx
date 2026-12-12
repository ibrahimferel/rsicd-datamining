import type { ReactNode } from "react";
import { ArrowUpRight, Database, GithubLogo, Info, Lightbulb, Warning } from "@phosphor-icons/react/dist/ssr";
import { slugify } from "@/lib/blog";
import { imageSize } from "@/lib/image-size";
import { SITE } from "@/lib/site";
import { ZoomImage } from "./post-tools";
import {
  AugmentationMatrix,
  CaptionSourceBars,
  EnsembleCV,
  FinetuneChart,
  MaskingDemo,
  ScenarioCarousel,
  TextModelBars,
  TextPrepExplorer,
  WeightSlider,
} from "./interactive";

function text(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(text).join("");
  if (node && typeof node === "object" && "props" in node) return text((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

const CALLOUT = {
  info: { icon: Info, cls: "bg-sky/[0.07] ring-sky/20 border-sky", tone: "text-sky" },
  warn: { icon: Warning, cls: "bg-warm/[0.08] ring-warm/25 border-warm", tone: "text-warm" },
  tip: { icon: Lightbulb, cls: "bg-accent-soft ring-accent/20 border-accent", tone: "text-accent-strong" },
};

function Callout({ type = "info", title, children }: { type?: keyof typeof CALLOUT; title?: string; children: ReactNode }) {
  const c = CALLOUT[type];
  const Icon = c.icon;
  return (
    <aside className={`not-prose my-8 flex gap-3 rounded-[var(--radius-inner)] border-l-4 p-5 ring-1 ${c.cls}`}>
      <Icon size={22} weight="duotone" className={`mt-0.5 shrink-0 ${c.tone}`} />
      <div className="text-[0.98rem] leading-relaxed text-ink/85 [&>p+p]:mt-2">
        {title && <p className={`mb-1 font-semibold ${c.tone}`}>{title}</p>}
        {children}
      </div>
    </aside>
  );
}

function Stats({ children }: { children: ReactNode }) {
  return <div className="tt-stats not-prose my-8 grid grid-cols-2 gap-3 md:grid-cols-4">{children}</div>;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[var(--radius-inner)] p-4">
      <p className="font-display text-[1.6rem] font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs leading-snug text-ink/70">{label}</p>
    </div>
  );
}

/** Kotak tautan ke repositori dataset RSICD. */
function DatasetCard() {
  return (
    <a
      href={SITE.datasetRepo}
      target="_blank"
      rel="noreferrer"
      className="not-prose group my-8 flex items-center gap-4 rounded-[var(--radius-card)] bg-[#0f3d22] p-5 text-white transition hover:bg-[#0b2f1a] md:p-6"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lime text-[#0f3d22]">
        <Database size={24} weight="duotone" />
      </span>
      <span className="flex-1">
        <span className="block text-xs tracking-wide text-white/60 uppercase">Sumber dataset</span>
        <span className="mt-0.5 block font-medium">RSICD (Remote Sensing Image Captioning Dataset)</span>
        <span className="mt-0.5 flex items-center gap-1.5 text-sm text-lime">
          <GithubLogo size={15} /> github.com/201528014227051/RSICD_optimal
        </span>
      </span>
      <ArrowUpRight size={22} className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

function Steps({ children }: { children: ReactNode }) {
  return <ol className="tt-steps not-prose my-8">{children}</ol>;
}

function Step({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="group relative flex gap-4 pb-6 last:pb-0">
      <span aria-hidden className="absolute top-10 bottom-0 left-[1.15rem] w-px bg-line group-last:hidden" />
      <span className="tt-dot relative grid size-9 shrink-0 place-items-center rounded-full font-mono text-sm text-white shadow-soft" />
      <div className="flex-1 rounded-[var(--radius-inner)] bg-surface p-4 ring-1 ring-line transition group-hover:-translate-y-0.5 group-hover:ring-accent/40">
        <p className="font-medium">{title}</p>
        <div className="mt-1 text-[0.97rem] leading-relaxed text-ink/80">{children}</div>
      </div>
    </li>
  );
}

/** Bagian yang bisa dibuka-tutup untuk detail teknis. */
function Details({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="not-prose group my-6 rounded-[var(--radius-inner)] bg-violet/[0.06] ring-1 ring-violet/20 open:bg-violet/[0.08]">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-medium text-violet [&::-webkit-details-marker]:hidden">
        {title}
        <span className="grid size-6 place-items-center rounded-full bg-violet/15 text-sm transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="px-4 pb-4 text-[0.97rem] leading-relaxed text-ink/85 [&>p+p]:mt-2">{children}</div>
    </details>
  );
}

const MARK = {
  hijau: "bg-lime/60",
  biru: "bg-sky/15 text-sky",
  ungu: "bg-violet/15 text-violet",
  jingga: "bg-warm/15 text-warm",
};

function Mark({ children, color = "hijau" }: { children: ReactNode; color?: keyof typeof MARK }) {
  return <mark className={`rounded px-1 py-0.5 font-medium text-inherit ${MARK[color]}`}>{children}</mark>;
}

export const mdxComponents = {
  h2: ({ children }: { children?: ReactNode }) => {
    const id = slugify(text(children));
    return (
      <h2 id={id} className="group scroll-mt-28">
        <a href={`#${id}`}>
          {children}
          <span aria-hidden className="ml-2 text-accent opacity-0 transition-opacity group-hover:opacity-100">#</span>
        </a>
      </h2>
    );
  },
  img: (p: { src?: string; alt?: string }) => {
    const src = p.src ?? "";
    const size = imageSize(src);
    return <ZoomImage src={src} alt={p.alt ?? ""} width={size?.width} height={size?.height} />;
  },
  table: ({ children }: { children?: ReactNode }) => (
    <div className="my-8 overflow-x-auto rounded-[var(--radius-inner)] ring-1 ring-line">
      <table>{children}</table>
    </div>
  ),
  Callout,
  Stats,
  Stat,
  DatasetCard,
  Steps,
  Step,
  Details,
  Mark,
  AugmentationMatrix,
  FinetuneChart,
  TextPrepExplorer,
  TextModelBars,
  CaptionSourceBars,
  EnsembleCV,
  WeightSlider,
  MaskingDemo,
  ScenarioCarousel,
};
