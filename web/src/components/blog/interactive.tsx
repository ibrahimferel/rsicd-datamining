"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { ZoomImage } from "./post-tools";
import { AnimatePresence, motion } from "motion/react";
import {
  AUGS,
  MODELS,
  S1,
  S2,
  S3,
  S4_MODELS,
  S4_SOURCES,
  S5,
  SCENARIOS,
  WEIGHTS,
  type Scenario,
} from "@/data/blog-data";

const f4 = (n: number) => n.toFixed(4).replace(".", ",");
const f2 = (n: number) => n.toFixed(2).replace(".", ",");
const pp = (n: number) => `${n >= 0 ? "+" : ""}${(n * 100).toFixed(2).replace(".", ",")} poin`;

/* ---------- kerangka bersama ---------- */

function Widget({ title, hint, children, footer }: { title: string; hint?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="not-prose my-10 rounded-[var(--radius-card)] bg-gradient-to-b from-accent-soft/60 to-surface p-5 ring-1 ring-line shadow-soft md:p-7">
      <p className="flex items-center gap-2 font-medium">
        <span aria-hidden className="h-4 w-1 rounded-full bg-accent" />
        {title}
      </p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-5">{children}</div>
      {footer && <div className="mt-4 border-t border-line pt-3 text-xs text-muted">{footer}</div>}
    </section>
  );
}

function Toggle<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full bg-surface-2 p-1 text-sm">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={`relative rounded-full px-3.5 py-1.5 transition-colors ${value === o.value ? "text-ink" : "text-muted hover:text-ink"}`}
        >
          {value === o.value && (
            <motion.span layoutId={`toggle-${label}`} className="absolute inset-0 rounded-full bg-surface shadow-soft ring-1 ring-line" transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} />
          )}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ---------- S1: matriks augmentasi ---------- */

export function AugmentationMatrix() {
  const [split, setSplit] = useState<"val" | "test">("val");
  const [hover, setHover] = useState<[number, number] | null>(null);
  const data = S1[split];
  const flat = data.flat();
  const lo = Math.min(...flat);
  const hi = Math.max(...flat);
  const shade = (v: number) => 0.08 + ((v - lo) / (hi - lo)) * 0.62;
  const [cr, cc] = S1.chosen;
  const info = hover ?? [cr, cc];
  const base = data[info[0]][0];
  const cur = data[info[0]][info[1]];

  return (
    <Widget
      title="Tabel 1. Macro-F1 untuk 12 kombinasi backbone dan augmentasi"
      hint="Pilih sel untuk melihat selisihnya terhadap varian tanpa augmentasi. Warna yang lebih pekat menunjukkan skor yang lebih tinggi, dan sel bergaris adalah varian terpilih."
      footer="Pemilihan varian memakai skor validasi. Skor uji hanya digunakan untuk pelaporan."
    >
      <Toggle
        label="Data S1"
        value={split}
        onChange={setSplit}
        options={[
          { value: "val", label: "Validasi" },
          { value: "test", label: "Uji" },
        ]}
      />
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[520px] border-separate border-spacing-1.5 text-sm">
          <thead>
            <tr>
              <th className="text-left font-normal text-muted" />
              {AUGS.map((a) => (
                <th key={a.key} className="pb-1 text-left text-xs font-medium text-muted">{a.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODELS.map((m, r) => (
              <tr key={m.key}>
                <th scope="row" className="pr-2 text-left font-medium">{m.label}</th>
                {data[r].map((v, c) => {
                  const chosen = r === cr && c === cc;
                  const active = info[0] === r && info[1] === c;
                  return (
                    <td key={c} className="p-0">
                      <button
                        type="button"
                        onMouseEnter={() => setHover([r, c])}
                        onFocus={() => setHover([r, c])}
                        onClick={() => setHover([r, c])}
                        className={`w-full rounded-lg px-3 py-3 text-left font-mono text-sm transition-all duration-300 ${active ? "scale-[1.03]" : ""} ${chosen ? "ring-2 ring-accent" : "ring-1 ring-line"}`}
                        style={{ background: `rgba(31,122,66,${shade(v)})`, color: shade(v) > 0.5 ? "#fff" : "var(--ink)" }}
                      >
                        {f4(v)}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm" aria-live="polite">
        <span className="font-medium">{MODELS[info[0]].label}, {AUGS[info[1]].label}</span>: {f4(cur)}
        {info[1] !== 0 && (
          <span className={cur - base >= 0 ? "text-accent" : "text-warm"}> ({pp(cur - base)} dibanding tanpa augmentasi)</span>
        )}
      </p>
    </Widget>
  );
}

/* ---------- S2: freeze vs fine-tuning ---------- */

export function FinetuneChart() {
  const [mode, setMode] = useState<"val" | "test" | "time" | "vram">("test");
  const colors = ["bg-ink/25", "bg-accent", "bg-sky"];
  const rows = mode === "time" ? S2.time : mode === "vram" ? S2.vram : S2[mode];
  const isScore = mode === "val" || mode === "test";
  const max = isScore ? 0.92 : Math.max(...rows.flat().filter((x): x is number => x != null));
  const min = isScore ? 0.86 : 0;
  const unit = mode === "time" ? "dtk" : mode === "vram" ? "MB" : "";
  const label = (v: number | null) => (v == null ? "tidak dilatih" : isScore ? f4(v) : `${v.toLocaleString("id-ID")} ${unit}`);

  return (
    <Widget
      title="Grafik 1. Perbandingan freeze, fine-tuning parsial, dan fine-tuning penuh"
      hint="Pilih tampilan untuk membandingkan skor dengan kebutuhan waktu dan memori."
      footer={isScore ? "Sumbu dimulai dari 0,86 agar selisih yang kecil tetap terlihat." : "VRAM untuk freeze tidak dicatat karena backbone tidak dilatih."}
    >
      <Toggle
        label="Tampilan S2"
        value={mode}
        onChange={setMode}
        options={[
          { value: "test", label: "F1 uji" },
          { value: "val", label: "F1 validasi" },
          { value: "time", label: "Waktu" },
          { value: "vram", label: "VRAM" },
        ]}
      />
      <div className="mt-6 space-y-5">
        {MODELS.map((m, r) => (
          <div key={m.key}>
            <p className="text-sm font-medium">{m.label}</p>
            <div className="mt-2 space-y-1.5">
              {S2.techniques.map((t, c) => {
                const v = rows[r][c];
                const w = v == null ? 0 : ((v - min) / (max - min)) * 100;
                const chosen = r === S2.chosen[0] && c === S2.chosen[1];
                return (
                  <div key={t} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 text-xs">
                    <span className="text-muted">{t}</span>
                    <div className="h-3 overflow-hidden rounded-full bg-ink/[0.05]">
                      <motion.div
                        className={`h-full rounded-full ${colors[c]} ${chosen && isScore ? "ring-2 ring-accent/40" : ""}`}
                        initial={false}
                        animate={{ width: `${Math.max(0, Math.min(100, w))}%` }}
                        transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                      />
                    </div>
                    <span className={`w-24 text-right font-mono ${chosen && isScore ? "font-semibold text-accent" : "text-muted"}`}>{label(v)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </Widget>
  );
}

/* ---------- S3: praproses teks ---------- */

export function TextPrepExplorer() {
  const [i, setI] = useState(0);
  const v = S3[i];
  return (
    <Widget
      title="Tabel 2. Hasil empat tahap praproses teks"
      hint="Pilih varian untuk melihat bentuk teks yang masuk ke model beserta skornya."
      footer="Skor dihitung dengan caption manusia pada data uji. Varian D digunakan pada tahap berikutnya."
    >
      <div className="flex flex-wrap gap-2">
        {S3.map((s, k) => (
          <button
            key={s.key}
            type="button"
            aria-pressed={i === k}
            onClick={() => setI(k)}
            className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${i === k ? "bg-ink text-bg" : "bg-surface-2 text-muted hover:text-ink"}`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={v.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          <p className="mt-5 text-sm text-muted">{v.note}</p>
          <p className="mt-3 rounded-[var(--radius-inner)] bg-surface-2 p-4 font-mono text-[0.82rem] leading-relaxed break-words">
            {v.example.split(" ").map((w, k) =>
              w === "masktoken" ? (
                <mark key={k} className="rounded bg-warm/20 px-1 text-warm">masktoken </mark>
              ) : (
                <span key={k}>{w} </span>
              ),
            )}
          </p>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            {[
              ["F1 uji", f4(v.f1)],
              ["Kosakata", v.vocab.toLocaleString("id-ID")],
              ["Token per citra", v.tokens.toString().replace(".", ",")],
            ].map(([k, val]) => (
              <div key={k} className="rounded-[var(--radius-inner)] ring-1 ring-line p-3">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-1 font-mono text-lg">{val}</dd>
              </div>
            ))}
          </dl>
        </motion.div>
      </AnimatePresence>
    </Widget>
  );
}

/* ---------- S4: bar sederhana ---------- */

function Bars({ rows, min, max }: { rows: { label: string; f1: number; chosen?: boolean; note?: string; time?: number }[]; min: number; max: number }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <ul className="space-y-2.5">
      {rows.map((r, k) => (
        <li key={r.label}>
          <button type="button" onClick={() => setOpen(open === k ? null : k)} className="group w-full text-left" aria-expanded={open === k}>
            <div className="flex justify-between gap-3 text-sm">
              <span className={r.chosen ? "font-medium text-accent" : ""}>{r.label}</span>
              <span className="font-mono text-xs text-muted">
                {f4(r.f1)}
                {r.time != null && ` · ${r.time.toLocaleString("id-ID")} dtk`}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-ink/[0.05]">
              <motion.div
                className={`h-full rounded-full ${r.chosen ? "bg-accent" : "bg-ink/25 group-hover:bg-ink/40"}`}
                initial={{ width: 0 }}
                whileInView={{ width: `${((r.f1 - min) / (max - min)) * 100}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: k * 0.06, ease: [0.32, 0.72, 0, 1] }}
              />
            </div>
          </button>
          <AnimatePresence>
            {open === k && r.note && (
              <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-sm text-muted">
                <span className="block pt-1.5">{r.note}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

export function TextModelBars() {
  return (
    <Widget title="Grafik 2. Perbandingan lima model teks" footer="Caption manusia dengan praproses D. Angka kedua adalah waktu latih. Sumbu dimulai dari 0,70.">
      <Bars rows={S4_MODELS} min={0.7} max={0.8} />
    </Widget>
  );
}

export function CaptionSourceBars() {
  return (
    <Widget title="Grafik 3. Perbandingan sumber caption" hint="Pilih baris untuk membaca keterangannya." footer="Format penamaan adalah sumber caption saat latih → saat uji. Model teks TF-IDF + LR.">
      <Bars rows={S4_SOURCES} min={0} max={0.8} />
    </Widget>
  );
}

/* ---------- S5: hasil CV ensemble ---------- */

export function EnsembleCV() {
  const [src, setSrc] = useState<"retrieval" | "manusia">("retrieval");
  const rows = S5[src];
  const lo = src === "retrieval" ? 0.8 : 0.77;
  const hi = 0.97;
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
  return (
    <Widget
      title="Grafik 4. Rata-rata Macro-F1 nested 5-fold CV pada data latih"
      hint="Titik menunjukkan rata-rata lima lipatan, dan garis menunjukkan rentang skor terendah sampai tertinggi."
      footer={
        src === "retrieval"
          ? "Model citra saja (A) memiliki skor yang setara dengan weighted voting. Varian A dan B hanya berperan sebagai pembanding."
          : "Caption manusia tidak tersedia untuk citra baru, sehingga hasil ini menunjukkan batas atas."
      }
    >
      <Toggle
        label="Sumber caption S5"
        value={src}
        onChange={setSrc}
        options={[
          { value: "retrieval", label: "Caption retrieval" },
          { value: "manusia", label: "Caption manusia" },
        ]}
      />
      <ul className="mt-6 space-y-4">
        {rows.map((r) => (
          <li key={r.key} className="grid grid-cols-[130px_1fr_64px] items-center gap-3 text-sm md:grid-cols-[170px_1fr_70px]">
            <span className={`${r.chosen ? "font-medium text-accent" : r.baseline ? "text-muted" : ""}`}>{r.label}</span>
            <div className="relative h-6">
              <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
              <motion.div
                className={`absolute top-1/2 h-0.5 -translate-y-1/2 rounded ${r.chosen ? "bg-accent" : "bg-ink/30"}`}
                initial={false}
                animate={{ left: x(r.min), width: `calc(${x(r.max)} - ${x(r.min)})` }}
                transition={{ duration: 0.5 }}
              />
              <motion.span
                className={`absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface ${r.chosen ? "bg-accent" : r.baseline ? "bg-ink/30" : "bg-ink/70"}`}
                initial={false}
                animate={{ left: x(r.mean) }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <span className={`text-right font-mono text-xs ${r.chosen ? "font-semibold text-accent" : "text-muted"}`}>{f4(r.mean)}</span>
          </li>
        ))}
      </ul>
    </Widget>
  );
}

/* ---------- bobot weighted voting ---------- */

export function WeightSlider() {
  const [k, setK] = useState(13);
  const p = WEIGHTS[k];
  const solo = WEIGHTS[WEIGHTS.length - 1];
  const W = 560;
  const H = 180;
  const lo = 0.75;
  const hi = 0.93;
  const px = (w: number) => 20 + w * (W - 40);
  const py = (v: number) => H - 20 - ((v - lo) / (hi - lo)) * (H - 40);
  const path = (key: "val" | "test") => WEIGHTS.map((d, i) => `${i ? "L" : "M"}${px(d.w)},${py(d[key])}`).join(" ");

  return (
    <Widget
      title="Grafik 5. Pengaruh bobot citra terhadap Macro-F1"
      hint="Geser slider untuk mengubah bobot citra w. Skor akhir dihitung sebagai w × citra + (1 − w) × teks, dengan model citra MobileNetV3 parsial."
      footer="Bobot dipilih berdasarkan skor validasi. Garis putus-putus menandai bobot terpilih, yaitu 0,65."
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Grafik F1 validasi dan uji terhadap bobot citra">
        {[0.8, 0.85, 0.9].map((g) => (
          <g key={g}>
            <line x1={20} x2={W - 20} y1={py(g)} y2={py(g)} stroke="var(--line)" />
            <text x={W - 18} y={py(g) - 4} fontSize="10" textAnchor="end" fill="var(--muted)">{f2(g)}</text>
          </g>
        ))}
        <line x1={px(0.65)} x2={px(0.65)} y1={14} y2={H - 20} stroke="var(--accent)" strokeDasharray="4 4" opacity={0.6} />
        <path d={path("val")} fill="none" stroke="var(--sky)" strokeWidth={2.5} />
        <path d={path("test")} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
        <motion.line x1={0} x2={0} y1={14} y2={H - 20} stroke="var(--ink)" strokeOpacity={0.25} animate={{ x1: px(p.w), x2: px(p.w) }} transition={{ duration: 0.25 }} />
        <motion.circle r={5} fill="var(--sky)" animate={{ cx: px(p.w), cy: py(p.val) }} transition={{ duration: 0.25 }} />
        <motion.circle r={5} fill="var(--accent)" animate={{ cx: px(p.w), cy: py(p.test) }} transition={{ duration: 0.25 }} />
        <g fontSize="11">
          <rect x={24} y={8} width={14} height={3} rx={1.5} fill="var(--sky)" />
          <text x={44} y={13} fill="var(--muted)">F1 validasi</text>
          <rect x={120} y={8} width={14} height={3} rx={1.5} fill="var(--accent)" />
          <text x={140} y={13} fill="var(--muted)">F1 uji</text>
        </g>
        <text x={20} y={H - 4} fontSize="10" fill="var(--muted)">teks saja</text>
        <text x={W - 20} y={H - 4} fontSize="10" fill="var(--muted)" textAnchor="end">citra saja</text>
      </svg>
      <label className="mt-3 block">
        <span className="sr-only">Bobot citra</span>
        <input
          type="range"
          min={0}
          max={WEIGHTS.length - 1}
          value={k}
          onChange={(e) => setK(Number(e.target.value))}
          className="w-full accent-[var(--accent)]"
        />
      </label>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4" aria-live="polite">
        {[
          ["Bobot citra", f2(p.w), "text-ink"],
          ["F1 validasi", f4(p.val), "text-sky"],
          ["F1 uji", f4(p.test), "text-accent"],
          ["Dibanding citra saja", pp(p.test - solo.test), p.test >= solo.test ? "text-accent" : "text-warm"],
        ].map(([a, b, c]) => (
          <div key={a} className="rounded-[var(--radius-inner)] ring-1 ring-line p-3">
            <p className="text-xs text-muted">{a}</p>
            <p className={`mt-1 font-mono text-lg ${c}`}>{b}</p>
          </div>
        ))}
      </div>
      {k !== 13 && (
        <button type="button" onClick={() => setK(13)} className="mt-3 text-sm font-medium text-accent-strong hover:underline">
          Kembali ke bobot terpilih (0,65)
        </button>
      )}
    </Widget>
  );
}

/* ---------- demo masking kebocoran label ---------- */

const KEYWORDS = [
  "airport", "bareland", "bare land", "baseball", "beach", "bridge", "center", "centre", "church", "commercial",
  "residential", "desert", "farmland", "forest", "industrial", "meadow", "mountain", "park", "parking", "playfield",
  "playground", "pond", "port", "railway", "station", "resort", "river", "school", "square", "stadium", "storage",
  "tank", "viaduct",
].sort((a, b) => b.length - a.length);
const KW_RE = new RegExp(`\\b(${KEYWORDS.join("|")})(s|es)?\\b`, "g");
const STOP = new Set(
  "a about above across after afterwards again against all almost alone along already also although always am among amongst amount an and another any anyhow anyone anything anyway anywhere are around as at back be became because become becomes becoming been before beforehand behind being below beside besides between beyond both bottom but by call can cannot could do done down due during each either else elsewhere enough etc even ever every everyone everything everywhere except few for former formerly from front full further get give go had has have he hence her here hers herself him himself his how however i if in into is it its itself keep last latter least less made many may me meanwhile might mine more moreover most mostly move much must my myself namely neither never nevertheless next no nobody none nor not nothing now nowhere of off often on once one only onto or other others otherwise our ours ourselves out over own part per perhaps please put rather same see seem seemed seeming seems several she should show side since so some somehow someone something sometime sometimes somewhere still such take than that the their them themselves then there thereafter thereby therefore therein these they third this those though through throughout thus to together too top toward towards under until up upon us very via was we well were what whatever when where whereas whether which while who whole whom whose why will with within without would yet you your yours yourself yourselves two three four five six".split(" "),
);
const singular = (w: string) => (w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

const SAMPLES = [
  "many planes are parked next to a long building in an airport .",
  "a river with a bridge over it passes through the green trees .",
  "several white storage tanks are near a road and some green trees .",
  "a round white gymnasium near a ground track field and some buildings .",
];

export function MaskingDemo() {
  const [text, setText] = useState(SAMPLES[0]);
  const { tokens, found } = useMemo(() => {
    const clean = text.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
    const words = clean.split(" ").filter((w) => w && !STOP.has(w)).map(singular).join(" ");
    const hits = [...new Set([...clean.matchAll(KW_RE)].map((m) => m[0]))];
    return { tokens: words.replace(KW_RE, "masktoken").split(" ").filter(Boolean), found: hits };
  }, [text]);

  return (
    <Widget
      title="Simulasi masking nama kelas"
      hint="Tuliskan caption berbahasa Inggris atau pilih contoh. Kata yang menyebut nama kelas akan diganti dengan masktoken."
      footer="Versi ringkas dari fungsi preprocess pada notebook. Lemmatization di sini hanya menghapus akhiran jamak."
    >
      <div className="flex flex-wrap gap-2">
        {SAMPLES.map((s, i) => (
          <button key={s} type="button" onClick={() => setText(s)} className={`rounded-full px-3 py-1 text-xs transition-colors ${text === s ? "bg-ink text-bg" : "bg-surface-2 text-muted hover:text-ink"}`}>
            Contoh {i + 1}
          </button>
        ))}
      </div>
      <label className="mt-4 block">
        <span className="text-xs text-muted">Caption</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={2}
          maxLength={300}
          className="mt-1 w-full resize-none rounded-[var(--radius-inner)] bg-surface-2 p-3 font-mono text-sm outline-none ring-1 ring-transparent focus:ring-accent/40"
        />
      </label>
      <p className="mt-4 text-xs text-muted">Teks yang diterima model</p>
      <p className="mt-1 flex min-h-12 flex-wrap gap-1.5 rounded-[var(--radius-inner)] ring-1 ring-line p-3 font-mono text-sm">
        <AnimatePresence initial={false}>
          {tokens.map((t, i) => (
            <motion.span
              key={`${i}-${t}`}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`rounded-md px-1.5 py-0.5 ${t === "masktoken" ? "bg-warm/15 text-warm" : "bg-surface-2"}`}
            >
              {t}
            </motion.span>
          ))}
        </AnimatePresence>
      </p>
      <p className="mt-3 text-sm" aria-live="polite">
        {found.length ? (
          <>Nama kelas yang terdeteksi: <span className="font-medium text-warm">{found.join(", ")}</span></>
        ) : (
          <span className="text-muted">Caption ini tidak memuat nama kelas, sehingga tidak ada kata yang diganti.</span>
        )}
      </p>
    </Widget>
  );
}

/* ---------- kartu skenario yang bisa digeser ---------- */

const TRACK_STYLE = {
  "Jalur citra": "bg-sky/10 text-sky",
  "Jalur teks": "bg-violet/10 text-violet",
  Gabungan: "bg-accent-soft text-accent-strong",
};
const BADGE_STYLE = { "Jalur citra": "bg-sky", "Jalur teks": "bg-violet", Gabungan: "bg-accent" };

function ScenarioCard({ s }: { s: Scenario }) {
  const [img, setImg] = useState(0);
  return (
    <article className="flex h-full flex-col rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-line shadow-soft md:p-7">
      <div className="flex items-center gap-3">
        <span className={`grid size-11 place-items-center rounded-full font-mono text-sm text-white ${BADGE_STYLE[s.track]}`}>{s.code}</span>
        <div>
          <h3 className="text-xl">{s.title}</h3>
          <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TRACK_STYLE[s.track]}`}>{s.track}</span>
        </div>
      </div>
      <p className="mt-4 text-[0.98rem] text-ink/80">{s.question}</p>

      <div className="mt-5 grid flex-1 gap-6 md:grid-cols-[1fr_1.1fr]">
        <div className="space-y-5">
          <div>
            <p className="text-xs font-medium tracking-wide text-muted uppercase">Cara pengujian</p>
            <p className="mt-1.5 text-sm">{s.setup}</p>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted uppercase">Yang dibandingkan</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {s.variants.map((x) => (
                <span key={x} className="rounded-full bg-surface-2 px-2.5 py-1 text-xs">{x}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted uppercase">Hasil utama (F1 makro)</p>
            <ul className="mt-2 divide-y divide-line rounded-[var(--radius-inner)] ring-1 ring-line">
              {s.results.map((r) => (
                <li key={r.label} className={`flex items-center justify-between gap-3 px-3 py-2 text-sm ${r.chosen ? "bg-accent-soft" : ""}`}>
                  <span className={r.chosen ? "font-medium text-accent-strong" : ""}>{r.label}</span>
                  <span className={`font-mono text-xs ${r.chosen ? "font-semibold text-accent-strong" : "text-muted"}`}>{r.value}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="rounded-[var(--radius-inner)] border-l-4 border-accent bg-lime/25 p-3 text-sm">
            <span className="font-semibold">Keputusan. </span>
            {s.decision}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium tracking-wide text-muted uppercase">Output notebook</p>
          <ZoomImage key={s.images[img].src} src={s.images[img].src} alt={s.images[img].alt} className="mt-2 mb-3" />
          {s.images.length > 1 && (
            <div className="flex gap-2">
              {s.images.map((m, i) => (
                <button
                  key={m.src}
                  type="button"
                  onClick={() => setImg(i)}
                  aria-label={`Tampilkan gambar ${i + 1}`}
                  aria-pressed={img === i}
                  className={`h-12 w-16 overflow-hidden rounded-md bg-white ring-1 transition ${img === i ? "ring-2 ring-accent" : "opacity-60 ring-line hover:opacity-100"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.src} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <Link href={`/blog/${s.post}`} className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-medium text-accent-strong hover:underline">
        Baca pembahasan lengkap <ArrowRight size={14} />
      </Link>
    </article>
  );
}

export function ScenarioCarousel() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const drag = useRef<{ x: number; left: number } | null>(null);

  const go = (i: number) => {
    const el = ref.current;
    const card = el?.children[Math.max(0, Math.min(SCENARIOS.length - 1, i))] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };

  const nearest = () => {
    const el = ref.current;
    if (!el) return 0;
    const cards = Array.from(el.children) as HTMLElement[];
    let best = 0;
    cards.forEach((c, i) => {
      if (Math.abs(c.offsetLeft - el.offsetLeft - el.scrollLeft) < Math.abs(cards[best].offsetLeft - el.offsetLeft - el.scrollLeft)) best = i;
    });
    return best;
  };
  const onScroll = () => setActive(nearest());
  const endDrag = () => {
    if (!drag.current || !ref.current) return;
    drag.current = null;
    ref.current.style.scrollSnapType = "";
    go(nearest());
  };

  return (
    <div className="not-prose my-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Pilih skenario" className="flex flex-wrap gap-1.5">
          {SCENARIOS.map((s, i) => (
            <button
              key={s.code}
              type="button"
              role="tab"
              aria-selected={active === i}
              onClick={() => go(i)}
              className={`rounded-full px-3 py-1.5 font-mono text-xs transition-colors ${active === i ? "bg-ink text-bg" : "bg-surface-2 text-muted hover:text-ink"}`}
            >
              {s.code}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 font-mono text-xs text-muted">
            {active + 1} / {SCENARIOS.length}
          </span>
          <button type="button" aria-label="Skenario sebelumnya" disabled={active === 0} onClick={() => go(active - 1)} className="grid size-9 place-items-center rounded-full bg-surface ring-1 ring-line transition hover:ring-accent/40 disabled:opacity-40">
            <ArrowLeft size={16} />
          </button>
          <button type="button" aria-label="Skenario berikutnya" disabled={active === SCENARIOS.length - 1} onClick={() => go(active + 1)} className="grid size-9 place-items-center rounded-full bg-surface ring-1 ring-line transition hover:ring-accent/40 disabled:opacity-40">
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div
        ref={ref}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="Kartu skenario, geser ke samping"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || (e.target as HTMLElement).closest("button,a,input")) return;
          drag.current = { x: e.clientX, left: ref.current!.scrollLeft };
          ref.current!.style.scrollSnapType = "none";
        }}
        onPointerMove={(e) => {
          if (drag.current && ref.current) ref.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
        }}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 outline-none [scrollbar-width:none] md:cursor-grab [&::-webkit-scrollbar]:hidden"
      >
        {SCENARIOS.map((s) => (
          <div key={s.code} className="w-[92%] shrink-0 snap-start md:w-[86%]">
            <ScenarioCard s={s} />
          </div>
        ))}
      </div>
      <p className="mt-1 text-center text-xs text-muted">Geser kartu ke samping atau gunakan tombol panah untuk berpindah skenario.</p>
    </div>
  );
}
