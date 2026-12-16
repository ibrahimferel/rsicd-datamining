"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { UploadSimple, ArrowCounterClockwise, Copy, DownloadSimple, WarningCircle } from "@phosphor-icons/react";
import type { ApiError, LabelProb, PredictResponse } from "@/lib/types";
import { classNameEn } from "@/lib/home-classes";
import { pct } from "@/lib/format";
import SlideCommit from "./slide-commit/SlideCommit";

type State =
  | { s: "idle" }
  | { s: "ready"; preview: string; name: string; file: File; slow: boolean; busy: boolean; err: string | null }
  | { s: "done"; preview: string; name: string; res: PredictResponse }
  | { s: "error"; preview: string | null; message: string };

const SAMPLES = ["farmland", "port", "park", "storagetanks", "beach", "stadium"];
const MAX = 4 * 1024 * 1024;

function Bars({ rows, tone }: { rows: LabelProb[]; tone: string }) {
  const reduce = useReducedMotion();
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between gap-2 text-sm">
            <span className="min-w-0 font-medium wrap-break-word">{classNameEn(r.label)}</span>
            <span className="shrink-0 font-mono text-muted">{pct(r.prob)}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink/[0.07]">
            <motion.div
              className={`h-full rounded-full ${tone}`}
              initial={reduce ? false : { width: 0 }}
              animate={{ width: `${Math.max(r.prob * 100, 1.5)}%` }}
              transition={{ duration: 0.8, ease: [0.32, 0.72, 0, 1] }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Predictor() {
  const [st, setSt] = useState<State>({ s: "idle" });
  const [drag, setDrag] = useState(false);
  const [copied, setCopied] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const urlRef = useRef<string | null>(null);

  // Bangunkan kontainer Modal sedini mungkin supaya unggahan pertama tidak menunggu lama.
  useEffect(() => {
    fetch("/api/health").catch(() => {});
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const resultRef = useRef<PredictResponse | null>(null);

  // Langkah 1: pilih citra, tampilkan pratinjau, tunggu pengguna menggeser tombol.
  const run = useCallback((file: File) => {
    if (file.size > MAX) return setSt({ s: "error", preview: null, message: "Ukuran berkas melebihi 4 MB." });
    if (!/^image\/(jpeg|png)$/.test(file.type))
      return setSt({ s: "error", preview: null, message: "Format tidak didukung. Gunakan citra JPG, JPEG, atau PNG." });
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const preview = URL.createObjectURL(file);
    urlRef.current = preview;
    resultRef.current = null;
    setSt({ s: "ready", preview, name: file.name, file, slow: false, busy: false, err: null });
  }, []);

  // Langkah 2: dipanggil SlideCommit. Promise ini memutar spinner di tombol.
  const detect = () => {
    if (st.s !== "ready") return;
    const file = st.file;
    setSt((p) => (p.s === "ready" ? { ...p, busy: true, err: null, slow: false } : p));
    const slowTimer = setTimeout(() => setSt((p) => (p.s === "ready" && p.busy ? { ...p, slow: true } : p)), 3000);
    const fd = new FormData();
    fd.append("file", file);
    return fetch("/api/predict", { method: "POST", body: fd })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error((data as ApiError).message ?? "Terjadi kesalahan.");
        resultRef.current = data as PredictResponse;
      })
      .catch((e: unknown) => {
        const message = e instanceof Error ? e.message : "Terjadi kesalahan.";
        setSt((p) => (p.s === "ready" ? { ...p, busy: false, slow: false, err: message } : p));
        throw e;
      })
      .finally(() => clearTimeout(slowTimer));
  };

  // Langkah 3: setelah pil "Selesai" tampil sebentar, pindah ke halaman hasil.
  const showResult = () => {
    setTimeout(() => {
      const res = resultRef.current;
      setSt((p) => (p.s === "ready" && res ? { s: "done", preview: p.preview, name: p.name, res } : p));
    }, 650);
  };

  const pickSample = async (key: string) => {
    try {
      const response = await fetch(`/classes/${key}.png`);
      if (!response.ok) throw new Error("Sample tidak dapat dimuat. Silakan pilih kembali.");
      const blob = await response.blob();
      run(new File([blob], `${key}.png`, { type: "image/png" }));
    } catch {
      setSt({ s: "error", preview: null, message: "Sample tidak dapat dimuat. Silakan pilih kembali." });
    }
  };

  const reset = () => {
    setCopied(false);
    setSt({ s: "idle" });
  };

  const json = st.s === "done" ? JSON.stringify(st.res, null, 2) : "";
  const copy = async () => {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    a.download = "terratutur-hasil.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  /* B1 dan B2: panel unggah, pratinjau, dan proses */
  if (st.s === "idle" || st.s === "error" || st.s === "ready") {
    const busy = st.s === "ready" && st.busy;
    return (
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              const f = e.dataTransfer.files?.[0];
              if (f && !busy) run(f);
            }}
            className={`relative flex min-h-[22rem] flex-col items-center justify-center overflow-hidden rounded-[var(--radius-card)] border-2 border-dashed p-6 text-center transition-colors duration-300 ${
              drag ? "border-accent bg-accent-soft" : "border-line bg-surface"
            }`}
          >
            {st.s === "ready" ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={st.preview} alt="Pratinjau citra yang diunggah" className="max-h-72 rounded-[var(--radius-inner)] object-contain" />
                <p className="mt-3 max-w-xs truncate text-sm text-muted">{st.name}</p>
                <div className="mt-6">
                  <SlideCommit
                    label="Geser untuk deteksi"
                    doneLabel="Selesai"
                    errorLabel="Gagal mendeteksi"
                    onConfirm={detect}
                    onDone={showResult}
                    trackColor="#e9f5ea"
                    handleColor="#1f7a42"
                    successColor="#1f7a42"
                    dangerColor="#e07a3f"
                    width={300}
                    height={60}
                    radius={30}
                    holdMs={0}
                  />
                </div>
                <div role="status" className="mt-4 min-h-10 max-w-sm text-sm text-muted">
                  {st.busy && (st.slow ? "Model sedang dibangunkan. Deteksi pertama bisa memakan sampai sekitar 20 detik." : "Mendeteksi jenis lahan…")}
                </div>
                {!st.busy && (
                  <button type="button" onClick={() => input.current?.click()} className="text-sm font-medium text-accent underline-offset-4 hover:underline">
                    Ganti citra
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="flex size-14 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
                  <UploadSimple size={26} weight="bold" aria-hidden />
                </span>
                <p className="mt-4 font-display text-xl font-bold">Letakkan citra di sini</p>
                <p className="mt-1 text-sm text-muted">JPG, JPEG, atau PNG, maksimal 4 MB.</p>
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="mt-5 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-on-accent transition-transform duration-300 active:scale-[0.97]"
                >
                  Pilih berkas
                </button>
              </>
            )}
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) run(f);
                e.target.value = "";
              }}
            />
          </div>

          {(st.s === "error" || (st.s === "ready" && st.err)) && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-warm/10 px-4 py-3 text-sm text-ink">
              <WarningCircle size={20} weight="bold" className="mt-px shrink-0 text-warm" aria-hidden />
              {st.s === "error" ? st.message : st.s === "ready" ? `${st.err} Geser lagi untuk mencoba ulang.` : null}
            </p>
          )}
        </div>

        <aside className="space-y-6">
          <div className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
            <h2 className="text-lg">Tidak punya citra?</h2>
            <p className="mt-1 text-sm text-muted">Klik salah satu contoh citra di bawah untuk langsung menggunakannya.</p>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {SAMPLES.map((k) => (
                <button
                  key={k}
                  type="button"
                  disabled={busy}
                  onClick={() => pickSample(k)}
                  className="group relative aspect-square overflow-hidden rounded-xl bg-surface-2 ring-1 ring-line transition-transform duration-300 active:scale-95 disabled:opacity-50"
                  aria-label={`Coba contoh ${classNameEn(k)}`}
                >
                  <Image src={`/classes/${k}.png`} alt="" draggable={false} fill sizes="120px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute inset-x-0 bottom-0 bg-ink/90 px-1 py-1 text-xs leading-tight font-medium text-white wrap-break-word">
                    {classNameEn(k)}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-[var(--radius-card)] bg-accent-soft p-6 text-sm text-ink/85">
            <p className="font-semibold text-accent-strong">Tentang hasilnya</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>Model dilatih pada citra udara 224 × 224 piksel dengan 31 jenis lahan.</li>
              <li>Citra di luar jenis tersebut tetap akan dipaksa masuk ke salah satunya.</li>
              <li>Citra tidak disimpan setelah diproses.</li>
            </ul>
          </div>
        </aside>
      </div>
    );
  }

  /* B3: hasil */
  const r = st.res;
  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="space-y-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={st.preview} alt="Citra yang dianalisis" className="w-full rounded-[var(--radius-card)] bg-surface-2 object-contain ring-1 ring-line" />
        <div className="rounded-[var(--radius-card)] bg-accent p-6 text-on-accent">
          <p className="text-sm opacity-85">Jenis lahan</p>
          <p className="mt-1 font-display text-4xl font-extrabold leading-tight wrap-break-word">{classNameEn(r.label)}</p>
          <p className="mt-2 font-mono text-sm opacity-90">Keyakinan {pct(r.confidence)}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-2 rounded-full bg-surface px-5 py-2.5 text-sm font-semibold ring-1 ring-line transition-transform duration-300 active:scale-[0.97]"
        >
          <ArrowCounterClockwise size={18} weight="bold" aria-hidden /> Coba citra lain
        </button>
      </div>

      <div className="space-y-5">
        <section className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
          <h2 className="text-lg">Tiga kandidat teratas</h2>
          <div className="mt-4"><Bars rows={r.top_k} tone="bg-ink" /></div>
        </section>
        <div className="grid gap-5 sm:grid-cols-2">
          <section className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
            <h2 className="text-lg">Jalur citra</h2>
            <div className="mt-4"><Bars rows={r.image_model_top} tone="bg-accent" /></div>
          </section>
          <section className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
            <h2 className="text-lg">Jalur teks</h2>
            <div className="mt-4"><Bars rows={r.text_model_top} tone="bg-warm" /></div>
          </section>
        </div>
        <section className="rounded-[var(--radius-card)] bg-surface p-6 ring-1 ring-line">
          <h2 className="text-lg">Caption tetangga</h2>
          <p className="mt-1 text-sm text-muted">Deskripsi dari citra latih yang paling mirip.</p>
          <ul className="mt-4 space-y-2">
            {r.captions.map((c) => (
              <li key={c} className="rounded-xl bg-surface-2 px-4 py-2.5 font-mono text-[0.82rem]">{c}</li>
            ))}
          </ul>
        </section>
        <section className="rounded-[var(--radius-card)] bg-surface-2 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg">Keluaran JSON</h2>
            <div className="flex gap-2">
              <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-4 py-2 text-sm font-semibold ring-1 ring-line active:scale-[0.97]">
                <Copy size={16} weight="bold" aria-hidden /> {copied ? "Tersalin" : "Salin"}
              </button>
              <button type="button" onClick={download} className="inline-flex items-center gap-1.5 rounded-full bg-surface px-4 py-2 text-sm font-semibold ring-1 ring-line active:scale-[0.97]">
                <DownloadSimple size={16} weight="bold" aria-hidden /> Unduh
              </button>
            </div>
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
            <div><dt className="text-muted">Metode</dt><dd className="font-mono">{r.method}</dd></div>
            <div><dt className="text-muted">Bobot citra</dt><dd className="font-mono">{r.w_img}</dd></div>
            <div><dt className="text-muted">Waktu</dt><dd className="font-mono">{r.latency_ms} ms</dd></div>
            <div><dt className="text-muted">Versi model</dt><dd className="font-mono">{r.model_version}</dd></div>
          </dl>
          <pre className="mt-4 max-h-72 overflow-auto rounded-xl bg-ink p-4 font-mono text-xs leading-relaxed text-bg">{json}</pre>
        </section>
      </div>
    </div>
  );
}
