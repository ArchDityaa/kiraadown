import { NextRequest, NextResponse } from "next/server";
import { extractTikTokUrl, resolveTikTok, UpstreamError } from "@/lib/resolve";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* Rate limit in-memory per IP: 10 request/menit (window tetap 60 detik).
   Dihitung sebelum validasi URL — perilaku sama seperti situs asli. */
type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const LIMIT = 10;
const WINDOW_MS = 60_000;

function clientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for") || "";
  const first = fwd.split(",")[0]?.trim();
  return first || req.headers.get("x-real-ip") || "unknown";
}

function hitRateLimit(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  let b = buckets.get(ip);
  if (!b || now >= b.resetAt) {
    b = { count: 0, resetAt: now + WINDOW_MS };
    buckets.set(ip, b);
  }
  if (b.count >= LIMIT) {
    return { limited: true, retryAfterSec: Math.max(1, Math.ceil((b.resetAt - now) / 1000)) };
  }
  b.count += 1;
  return { limited: false, retryAfterSec: 0 };
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    usage: "POST { url, hd? }",
    limits: {
      perIpPerMinute: LIMIT,
      upstream: "1 req/detik (TikWM gratis)",
    },
    chain: ["tikwm", "worker", "oembed"],
  });
}

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = hitRateLimit(ip);
  if (rl.limited) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar.", retryAfterSec: rl.retryAfterSec },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  let body: { url?: unknown; hd?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const url = extractTikTokUrl(typeof body.url === "string" ? body.url : "");
  if (!url) {
    return NextResponse.json(
      { error: "URL tidak valid. Gunakan link TikTok (tiktok.com, vm.tiktok.com, vt.tiktok.com)." },
      { status: 400 },
    );
  }
  const hd = body.hd === true;

  try {
    const { data, warning } = await resolveTikTok(url, hd);
    return NextResponse.json(warning ? { data, warning } : { data });
  } catch (e) {
    const status = e instanceof UpstreamError ? e.status : 502;
    const label = status >= 100 && status < 600 ? status : 502;
    return NextResponse.json({ error: `upstream ${label}` }, { status: 502 });
  }
}
