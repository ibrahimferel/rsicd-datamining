import { NextRequest, NextResponse } from "next/server";
import { mockResponse, rateLimited, sniffImage } from "@/lib/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;

function err(status: number, error: string, message: string) {
  return NextResponse.json({ error, message }, { status });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "lokal";
  if (rateLimited(ip)) return err(429, "rate_limited", "Terlalu banyak permintaan. Coba lagi satu menit lagi.");

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return err(400, "bad_request", "Permintaan tidak dapat dibaca.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return err(400, "no_file", "Berkas citra tidak ditemukan.");
  if (file.size > MAX_BYTES) return err(413, "too_large", "Ukuran berkas melebihi 4 MB.");

  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (kind !== "jpeg" && kind !== "png") return err(415, "bad_type", "Gunakan citra JPG, JPEG, atau PNG.");

  if (process.env.TERRATUTUR_MOCK === "1") {
    await new Promise((r) => setTimeout(r, 900));
    return NextResponse.json(mockResponse());
  }

  const url = process.env.MODAL_URL;
  const token = process.env.MODAL_TOKEN;
  if (!url || !token) return err(503, "not_configured", "Layanan model belum dikonfigurasi.");

  const out = new FormData();
  out.append("file", new Blob([bytes], { type: `image/${kind}` }), `upload.${kind}`);

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/predict`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: out,
      signal: AbortSignal.timeout(60_000),
      cache: "no-store",
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403)
        return err(502, "upstream_auth", "Layanan model menolak kunci akses.");
      return err(502, "upstream", "Layanan model gagal memproses citra.");
    }
    return NextResponse.json(await res.json());
  } catch (e) {
    const timeout = e instanceof Error && e.name === "TimeoutError";
    return err(504, timeout ? "timeout" : "unreachable", timeout
      ? "Layanan model terlalu lama menjawab. Coba lagi."
      : "Layanan model tidak dapat dihubungi.");
  }
}
