import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 125_829_120; // 120 MB
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

const ALLOWED_SUFFIXES = [
  "tiktokcdn.com",
  "tiktokcdn-us.com",
  "tiktokcdn-eu.com",
  "akamaized.net",
  "tikwm.com",
];

function hostAllowed(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return ALLOWED_SUFFIXES.some((s) => h === s || h.endsWith(`.${s}`));
}

function sanitizeFilename(raw: string | null): string {
  if (!raw) return "";
  const base = raw.split(/[\\/]/).pop() || "";
  return base.replace(/[^\w.\- ]+/g, "").trim().slice(0, 120);
}

function parseTarget(req: NextRequest): { target: URL; filename: string } | NextResponse {
  const raw = req.nextUrl.searchParams.get("url");
  let target: URL;
  try {
    if (!raw) throw new Error("kosong");
    target = new URL(raw);
  } catch {
    return NextResponse.json({ error: "Parameter url tidak valid." }, { status: 400 });
  }
  if (!hostAllowed(target.hostname)) {
    return NextResponse.json({ error: "Host media tidak diizinkan." }, { status: 403 });
  }
  const filename =
    sanitizeFilename(req.nextUrl.searchParams.get("filename")) || `kiraadown-${Date.now()}`;
  return { target, filename };
}

const tooBig = (size: number, contentType: string) =>
  NextResponse.json(
    {
      error: "File melebihi batas proxy 120 MB. Buka langsung dari CDN untuk mengunduh.",
      size,
      maxBytes: MAX_BYTES,
    },
    {
      status: 413,
      headers: {
        "X-File-Size": String(size),
        "X-Max-Bytes": String(MAX_BYTES),
        "X-Content-Type": contentType,
        "Cache-Control": "private, max-age=300",
      },
    },
  );

async function upstream(target: URL, method: "GET" | "HEAD") {
  return fetch(target.toString(), {
    method,
    headers: { "User-Agent": UA, Referer: "https://www.tiktok.com/" },
    redirect: "follow",
    cache: "no-store",
  });
}

/** Ukuran file: coba HEAD dulu; sebagian CDN menolak HEAD (503) — fallback Range GET 0-0. */
async function probeSize(target: URL): Promise<{ size: number; contentType: string } | null> {
  try {
    const res = await upstream(target, "HEAD");
    const len = Number(res.headers.get("content-length") || 0);
    if (res.ok && len > 0) {
      return { size: len, contentType: res.headers.get("content-type") || "application/octet-stream" };
    }
  } catch {
    /* lanjut ke fallback */
  }
  try {
    const res = await fetch(target.toString(), {
      method: "GET",
      headers: { "User-Agent": UA, Referer: "https://www.tiktok.com/", Range: "bytes=0-0" },
      redirect: "follow",
      cache: "no-store",
    });
    const contentType = res.headers.get("content-type") || "application/octet-stream";
    const range = res.headers.get("content-range") || "";
    const total = Number(range.split("/").pop() || 0);
    const len = Number(res.headers.get("content-length") || 0);
    const size = total > 0 ? total : len;
    res.body?.cancel().catch(() => undefined);
    if (res.ok && size > 0) return { size, contentType };
  } catch {
    /* gagal */
  }
  return null;
}

export async function HEAD(req: NextRequest) {
  const parsed = parseTarget(req);
  if (parsed instanceof NextResponse) return parsed;
  try {
    const probed = await probeSize(parsed.target);
    if (!probed) return new NextResponse(null, { status: 502 });
    const { size, contentType } = probed;
    if (size > MAX_BYTES) return tooBig(size, contentType);
    return new NextResponse(null, {
      status: 200,
      headers: {
        "X-Content-Type": contentType,
        "X-File-Size": String(size),
        "X-Max-Bytes": String(MAX_BYTES),
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}

export async function GET(req: NextRequest) {
  const parsed = parseTarget(req);
  if (parsed instanceof NextResponse) return parsed;
  try {
    const res = await upstream(parsed.target, "GET");
    if (!res.ok || !res.body) {
      return NextResponse.json(
        { error: "Gagal mengambil file dari CDN." },
        { status: 502 },
      );
    }
    const size = Number(res.headers.get("content-length") || 0);
    const contentType = res.headers.get("content-type") || "application/octet-stream";
    if (size > MAX_BYTES) {
      /* hentikan streaming sedini mungkin */
      res.body.cancel().catch(() => undefined);
      return tooBig(size, contentType);
    }
    const headers = new Headers();
    headers.set("Content-Type", contentType);
    if (res.headers.get("content-length")) {
      headers.set("Content-Length", res.headers.get("content-length") as string);
    }
    headers.set(
      "Content-Disposition",
      `attachment; filename="${parsed.filename}"; filename*=UTF-8''${encodeURIComponent(parsed.filename)}`,
    );
    headers.set("Cache-Control", "private, max-age=300");
    return new NextResponse(res.body, { status: 200, headers });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil file dari CDN." }, { status: 502 });
  }
}
