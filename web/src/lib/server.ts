import type { PredictResponse } from "./types";

const buckets = new Map<string, { n: number; reset: number }>();

/** Pembatas laju sederhana di memori. Cukup untuk demo; ganti dengan penyimpanan bersama bila diskalakan. */
export function rateLimited(ip: string): boolean {
  const limit = Number(process.env.RATE_LIMIT_PER_MIN ?? 10);
  const now = Date.now();
  const b = buckets.get(ip);
  if (!b || b.reset < now) {
    buckets.set(ip, { n: 1, reset: now + 60_000 });
    return false;
  }
  b.n += 1;
  return b.n > limit;
}

/** Periksa tipe berkas dari byte awal, bukan dari nama atau header klien. */
export function sniffImage(buf: Uint8Array): "jpeg" | "png" | "webp" | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (
    buf.length > 12 &&
    buf[0] === 0x52 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x46 &&
    buf[8] === 0x57 && buf[9] === 0x45 && buf[10] === 0x42 && buf[11] === 0x50
  )
    return "webp";
  return null;
}

export function mockResponse(): PredictResponse {
  return {
    label: "farmland",
    confidence: 0.897,
    top_k: [
      { label: "farmland", prob: 0.897 },
      { label: "meadow", prob: 0.055 },
      { label: "bareland", prob: 0.021 },
    ],
    image_model_top: [
      { label: "farmland", prob: 0.96 },
      { label: "meadow", prob: 0.02 },
      { label: "bareland", prob: 0.01 },
    ],
    text_model_top: [
      { label: "farmland", prob: 0.78 },
      { label: "meadow", prob: 0.12 },
      { label: "bareland", prob: 0.04 },
    ],
    captions: [
      "many pieces of farmlands are together .",
      "green farmland divided into several rectangular plots .",
      "a large piece of farmland with some roads beside it .",
    ],
    method: "D_weighted_voting",
    w_img: 0.65,
    model_version: "mock",
    latency_ms: 420,
  };
}
