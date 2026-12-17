"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowCounterClockwise,
  ArrowUpRight,
  Copy,
  DownloadSimple,
  ImageSquare,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import type { ApiError, LabelProb, PredictResponse } from "@/lib/types";
import { classNameEn } from "@/lib/home-classes";
import { pct } from "@/lib/format";
import SlideCommit from "./slide-commit/SlideCommit";

type State =
  | { s: "idle" }
  | { s: "ready"; preview: string; name: string; file: File; sample?: string; slow: boolean; busy: boolean; err: string | null }
  | { s: "done"; preview: string; name: string; res: PredictResponse }
  | { s: "error"; preview: string | null; message: string };

const SAMPLES = ["farmland", "port", "park", "storagetanks", "beach", "stadium"];
const MAX = 4 * 1024 * 1024;
const secondaryButton =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-accent-strong ring-1 ring-line transition-colors hover:bg-accent-soft active:bg-[#d8ecdc]";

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
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const urlRef = useRef<string | null>(null);

  // Bangunkan kontainer Modal sedini mungkin supaya unggahan pertama tidak menunggu lama.
  useEffect(() => {
    fetch("/api/health").catch(() => {});
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const resultRef = useRef<PredictResponse | null>(null);
  const hasResult = st.s === "done";

  useEffect(() => {
    if (hasResult) resultHeading.current?.focus();
  }, [hasResult]);

  // Langkah 1: pilih citra, tampilkan pratinjau, tunggu pengguna menggeser tombol.
  const run = useCallback((file: File, sample?: string) => {
    if (file.size > MAX) return setSt({ s: "error", preview: null, message: "Ukuran berkas melebihi 4 MB." });
    if (!/^image\/(jpeg|png)$/.test(file.type))
      return setSt({ s: "error", preview: null, message: "Format tidak didukung. Gunakan citra JPG, JPEG, atau PNG." });
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const preview = URL.createObjectURL(file);
    urlRef.current = preview;
    resultRef.current = null;
    setSt({ s: "ready", preview, name: file.name, file, sample, slow: false, busy: false, err: null });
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
      if (!response.ok) throw new Error("Contoh citra tidak dapat dimuat. Silakan pilih kembali.");
      const blob = await response.blob();
      run(new File([blob], `${key}.png`, { type: "image/png" }), key);
    } catch {
      setSt({ s: "error", preview: null, message: "Contoh citra tidak dapat dimuat. Silakan pilih kembali." });
    }
  };

  const reset = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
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

  if (st.s !== "done") {
    const busy = st.s === "ready" && st.busy;
    const error = st.s === "error" ? st.message : st.s === "ready" ? st.err : null;

    return (
      <div className="grid min-w-0 overflow-hidden rounded-[var(--radius-card)] bg-surface ring-1 ring-line lg:grid-cols-[1.25fr_0.75fr]">
        <section aria-labelledby="judul-unggah" className="min-w-0 p-5 sm:p-7 lg:p-8">
          <h2 id="judul-unggah" className="text-[1.45rem]">
            {st.s === "ready" ? "Pratinjau citra" : "Unggah citra"}
          </h2>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png"
            aria-label="Pilih berkas citra"
            hidden
            disabled={busy}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) run(file);
              event.target.value = "";
            }}
          />

          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!busy) setDrag(true);
            }}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDrag(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDrag(false);
              const file = event.dataTransfer.files?.[0];
              if (file && !busy) run(file);
            }}
            className={`mt-4 flex min-h-64 w-full flex-col items-center justify-center rounded-[var(--radius-inner)] border border-dashed px-3 py-6 text-center transition-colors sm:min-h-[19rem] sm:px-6 ${
              drag ? "border-accent bg-accent-soft" : "border-[#acbfaf] bg-[#f8faf7]"
            }`}
          >
            {st.s === "ready" ? (
              <>
                <div className="grid min-h-40 w-full place-items-center overflow-hidden rounded-xl bg-[#eaf0e8] p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={st.preview}
                    alt="Pratinjau citra yang dipilih"
                    className="max-h-52 max-w-full rounded-lg object-contain"
                  />
                </div>
                <p className="mt-3 w-full truncate text-sm text-muted" title={st.name}>{st.name}</p>
                <div className="mt-4">
                  <SlideCommit
                    key={st.preview}
                    label="Geser untuk deteksi"
                    doneLabel="Selesai"
                    errorLabel="Gagal mendeteksi"
                    onConfirm={detect}
                    onDone={showResult}
                    trackColor="#e6f2e7"
                    handleColor="#1f503c"
                    successColor="#1f503c"
                    dangerColor="#a84424"
                    width={228}
                    height={54}
                    radius={27}
                    holdMs={0}
                  />
                </div>
                <div role="status" className={`max-w-sm text-sm text-muted ${busy ? "mt-3" : ""}`}>
                  {busy && (st.slow
                    ? "Model sedang dimulai. Deteksi pertama mungkin memerlukan waktu lebih lama."
                    : "Mendeteksi jenis lahan…")}
                </div>
                {!busy && (
                  <button
                    type="button"
                    onClick={() => input.current?.click()}
                    className="mt-1 min-h-11 px-3 text-sm font-medium text-accent-strong underline-offset-4 hover:underline"
                  >
                    Ganti citra
                  </button>
                )}
              </>
            ) : (
              <>
                <span className="grid size-13 place-items-center rounded-2xl bg-accent-soft text-accent-strong">
                  <UploadSimple size={25} weight="regular" aria-hidden="true" />
                </span>
                <p className="mt-4 text-lg font-medium text-ink">Seret citra ke sini</p>
                <p className="mt-1 text-sm text-muted">JPG, JPEG, atau PNG hingga 4 MB</p>
                <button
                  type="button"
                  onClick={() => input.current?.click()}
                  className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-on-accent transition-[background-color,translate] hover:bg-accent-strong motion-safe:hover:-translate-y-px motion-safe:active:translate-y-px"
                >
                  Pilih berkas
                  <ArrowUpRight size={16} aria-hidden="true" />
                </button>
              </>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-[#fbefe9] px-4 py-3 text-sm text-[#7a351e]">
              <WarningCircle size={20} className="mt-px shrink-0" aria-hidden="true" />
              {st.s === "ready" ? `${error} Geser lagi untuk mencoba ulang.` : error}
            </p>
          )}
        </section>

        <section
          aria-labelledby="judul-contoh"
          className="min-w-0 border-t border-line bg-[#edf3ec] p-5 sm:p-7 lg:border-t-0 lg:border-l lg:p-8"
        >
          <div className="flex items-center gap-2.5 text-[#1f503c]">
            <ImageSquare size={23} aria-hidden="true" />
            <h2 id="judul-contoh" className="text-[1.45rem]">Contoh citra</h2>
          </div>
          <p className="mt-2 text-sm text-[#4a5f50]">Pilih satu citra untuk melihat pratinjaunya.</p>

          <ul className="mt-4 grid grid-cols-3 gap-x-2.5 gap-y-3 sm:gap-x-3">
            {SAMPLES.map((key) => {
              const name = classNameEn(key);
              const selected = st.s === "ready" && st.sample === key;
              return (
                <li key={key} className="min-w-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => pickSample(key)}
                    aria-label={`Coba contoh ${name}`}
                    aria-current={selected ? true : undefined}
                    className="group block w-full min-w-0 rounded-xl text-left transition-transform motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 disabled:opacity-50"
                  >
                    <span className={`relative block aspect-[1.28] overflow-hidden rounded-lg bg-[#dce7dc] ${
                      selected ? "ring-2 ring-accent ring-offset-2 ring-offset-[#edf3ec]" : ""
                    }`}>
                      <Image
                        src={`/classes/${key}.png`}
                        alt=""
                        draggable={false}
                        fill
                        sizes="(min-width: 1024px) 128px, (min-width: 640px) 29vw, 28vw"
                        className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-[1.03]"
                      />
                    </span>
                    <span className="mt-1.5 block wrap-break-word text-[0.78rem] leading-tight font-medium text-[#234c3a]">
                      {name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  const result = st.res;
  return (
    <div className="min-w-0 rounded-[var(--radius-card)] bg-surface p-5 ring-1 ring-line sm:p-7 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 ref={resultHeading} tabIndex={-1} className="scroll-mt-24 text-[1.65rem] text-[#1f503c]">
          Hasil klasifikasi
        </h2>
        <button type="button" onClick={reset} className={secondaryButton}>
          <ArrowCounterClockwise size={18} aria-hidden="true" /> Coba citra lain
        </button>
      </div>

      <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="min-w-0 overflow-hidden rounded-[var(--radius-inner)] bg-[#1f503c] text-white">
          <div className="grid aspect-[4/3] place-items-center overflow-hidden bg-[#eaf0e8]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={st.preview} alt="Citra yang dianalisis" className="size-full min-h-0 object-contain" />
          </div>
          <div className="p-5 sm:p-6">
            <p className="text-sm text-[#e4efdf]">Jenis lahan teratas</p>
            <p className="mt-1 font-display text-3xl leading-tight font-medium wrap-break-word">{classNameEn(result.label)}</p>
            <p className="mt-2 text-sm text-[#e4efdf]">Keyakinan {pct(result.confidence)}</p>
          </div>
        </div>

        <div className="min-w-0 divide-y divide-line rounded-[var(--radius-inner)] bg-[#f5f8f4] px-4 sm:px-6">
          <section className="py-5">
            <h3 className="text-lg text-[#1f503c]">Tiga kandidat teratas</h3>
            <div className="mt-4"><Bars rows={result.top_k} tone="bg-[#1f503c]" /></div>
          </section>
          <div className="grid gap-6 py-5 sm:grid-cols-2">
            <section className="min-w-0">
              <h3 className="text-lg text-[#1f503c]">Jalur citra</h3>
              <div className="mt-4"><Bars rows={result.image_model_top} tone="bg-accent" /></div>
            </section>
            <section className="min-w-0">
              <h3 className="text-lg text-[#1f503c]">Jalur teks</h3>
              <div className="mt-4"><Bars rows={result.text_model_top} tone="bg-[#a36b37]" /></div>
            </section>
          </div>
        </div>
      </div>

      <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="min-w-0 rounded-[var(--radius-inner)] bg-[#f5f8f4] p-5 sm:p-6">
          <h3 className="text-lg text-[#1f503c]">Deskripsi dari citra serupa</h3>
          <ul lang="en" className="mt-3 divide-y divide-line text-sm text-ink">
            {result.captions.map((caption) => (
              <li key={caption} className="py-2.5">{caption}</li>
            ))}
          </ul>
        </section>

        <section className="min-w-0 rounded-[var(--radius-inner)] bg-[#f5f8f4] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg text-[#1f503c]">Keluaran JSON</h3>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className={secondaryButton}>
                <Copy size={16} aria-hidden="true" /> {copied ? "Tersalin" : "Salin"}
              </button>
              <button type="button" onClick={download} className={secondaryButton}>
                <DownloadSimple size={16} aria-hidden="true" /> Unduh
              </button>
            </div>
          </div>
          <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <div><dt className="text-muted">Metode</dt><dd className="font-mono">{result.method}</dd></div>
            <div><dt className="text-muted">Bobot citra</dt><dd className="font-mono">{result.w_img}</dd></div>
            <div><dt className="text-muted">Waktu</dt><dd className="font-mono">{result.latency_ms} ms</dd></div>
            <div><dt className="text-muted">Versi model</dt><dd className="font-mono">{result.model_version}</dd></div>
          </dl>
          <pre aria-label="Data hasil dalam format JSON" tabIndex={0} className="mt-4 max-h-56 overflow-auto rounded-xl bg-[#173c2d] p-4 font-mono text-xs leading-relaxed text-white">{json}</pre>
        </section>
      </div>
    </div>
  );
}
