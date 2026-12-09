import { NextResponse } from "next/server";

export const runtime = "nodejs";

/** Membangunkan kontainer Modal sebelum pengguna mengunggah citra. */
export async function GET() {
  if (process.env.TERRATUTUR_MOCK === "1") return NextResponse.json({ status: "ok", mock: true });
  const url = process.env.MODAL_URL;
  if (!url) return NextResponse.json({ status: "not_configured" }, { status: 503 });
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/health`, {
      signal: AbortSignal.timeout(45_000),
      cache: "no-store",
    });
    return NextResponse.json({ status: res.ok ? "ok" : "down" }, { status: res.ok ? 200 : 502 });
  } catch {
    return NextResponse.json({ status: "down" }, { status: 502 });
  }
}
