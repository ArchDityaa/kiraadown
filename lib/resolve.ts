import type { ResolveData } from "./types";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const TIMEOUT_MS = 20_000;

export const TIKTOK_HOSTS = [
  "tiktok.com",
  "www.tiktok.com",
  "vm.tiktok.com",
  "vt.tiktok.com",
  "m.tiktok.com",
];

export class UpstreamError extends Error {
  status: number;
  constructor(msg: string, status = 502) {
    super(msg);
    this.status = status;
  }
}

/** Ambil URL TikTok pertama dari teks yang mungkin berisi caption tambahan. */
export function extractTikTokUrl(raw: string): string | null {
  const trimmed = (raw || "").trim();
  const candidates = [
    trimmed,
    ...Array.from(trimmed.matchAll(/https?:\/\/[^\s]+/gi)).map((m) => m[0]),
  ];
  for (const c of candidates) {
    try {
      const u = new URL(c);
      if (TIKTOK_HOSTS.includes(u.hostname.toLowerCase())) return u.toString();
    } catch {
      /* coba kandidat berikutnya */
    }
  }
  return null;
}

function timeoutSignal() {
  return AbortSignal.timeout(TIMEOUT_MS);
}

/* ------------------------------------------------------------------ */
/* 1) TikWM — https://www.tikwm.com/api/ (gratis, tanpa kunci)         */
/* ------------------------------------------------------------------ */
type TikwmData = {
  id?: string;
  title?: string;
  cover?: string;
  origin_cover?: string;
  duration?: number;
  create_time?: number;
  digg_count?: number;
  comment_count?: number;
  share_count?: number;
  play?: string;
  wmplay?: string;
  hdplay?: string;
  music?: string;
  images?: string[];
  author?: { unique_id?: string; nickname?: string; avatar?: string };
  music_info?: { play?: string };
};

async function fromTikwm(url: string, hd: boolean): Promise<ResolveData> {
  const form = new URLSearchParams({ url });
  if (hd) form.set("hd", "1");
  const res = await fetch("https://www.tikwm.com/api/", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
      Referer: "https://www.tikwm.com/",
    },
    body: form.toString(),
    signal: timeoutSignal(),
    cache: "no-store",
  });
  if (!res.ok) throw new UpstreamError(`tikwm http ${res.status}`, res.status);
  const json = (await res.json()) as { code?: number; msg?: string; data?: TikwmData };
  if (json.code !== 0 || !json.data?.id) {
    const st = typeof json.code === "number" && json.code >= 100 ? json.code : 400;
    throw new UpstreamError(json.msg || "tikwm gagal", st);
  }
  const d = json.data;
  const images = Array.isArray(d.images) ? d.images : [];
  return {
    id: String(d.id),
    type: images.length > 0 ? "images" : "video",
    title: d.title || "",
    author: d.author?.nickname || "",
    username: d.author?.unique_id || "",
    avatar: d.author?.avatar || "",
    cover: d.cover || d.origin_cover || "",
    duration: Number(d.duration) || 0,
    likes: Number(d.digg_count) || 0,
    comments: Number(d.comment_count) || 0,
    shares: Number(d.share_count) || 0,
    createdAt: d.create_time ? new Date(d.create_time * 1000).toISOString() : "",
    video: {
      noWatermark: d.play || "",
      watermark: d.wmplay || "",
      hd: d.hdplay || "",
    },
    audio: d.music || d.music_info?.play || "",
    images,
    source: "tikwm",
    hdRequested: hd,
  };
}

/* ------------------------------------------------------------------ */
/* 2) Worker cadangan — Cloudflare Workers publik tdownv4              */
/* ------------------------------------------------------------------ */
type WorkerJson = {
  title?: string;
  content_type?: string;
  video_id?: string;
  id?: string;
  cover?: string;
  thumbnail?: string;
  duration?: number;
  create_time?: number;
  like_count?: number;
  comment_count?: number;
  share_count?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  download_url?: string;
  play?: string;
  wmplay?: string;
  hdplay?: string;
  audio_url?: string;
  music?: string;
  images?: string[];
  error?: string;
  author?: {
    username?: string;
    unique_id?: string;
    nickname?: string;
    name?: string;
    avatar?: string;
    duration?: number;
    like_count?: number;
    audio_url?: string;
  };
};

async function fromWorker(url: string, hd: boolean): Promise<ResolveData> {
  const endpoint = `https://tdownv4.sl-bjs.workers.dev/?down=${encodeURIComponent(url)}`;
  const res = await fetch(endpoint, {
    headers: { "User-Agent": UA },
    signal: timeoutSignal(),
    cache: "no-store",
  });
  if (!res.ok) throw new UpstreamError(`worker http ${res.status}`, res.status);
  const j = (await res.json()) as WorkerJson;
  if (j.error || (!j.video_id && !j.id && !j.download_url && !j.play)) {
    throw new UpstreamError(j.error || "worker gagal", 502);
  }
  const a = j.author || {};
  const images = Array.isArray(j.images) ? j.images : [];
  const noWm = j.download_url || j.play || "";
  const created =
    typeof j.create_time === "number"
      ? new Date(j.create_time > 1e12 ? j.create_time : j.create_time * 1000).toISOString()
      : "";
  const idFromUrl = url.match(/(\d{10,})/)?.[1] || "";
  return {
    id: String(j.video_id || j.id || idFromUrl || `worker-${Date.now()}`),
    type: images.length > 0 ? "images" : "video",
    title: j.title || "",
    author: a.nickname || a.name || "",
    username: a.username || a.unique_id || "",
    avatar: a.avatar || "",
    cover: j.cover || j.thumbnail || "",
    duration: Number(j.duration ?? a.duration) || 0,
    likes: Number(j.like_count ?? a.like_count ?? j.likes) || 0,
    comments: Number(j.comment_count ?? j.comments) || 0,
    shares: Number(j.share_count ?? j.shares) || 0,
    createdAt: created,
    video: {
      noWatermark: noWm,
      watermark: j.wmplay || noWm,
      hd: j.hdplay || (hd ? noWm : ""),
    },
    audio: a.audio_url || j.audio_url || j.music || "",
    images,
    source: "worker",
    hdRequested: hd,
  };
}

/* ------------------------------------------------------------------ */
/* 3) TikTok oEmbed — metadata dasar resmi                             */
/* ------------------------------------------------------------------ */
type OembedJson = {
  title?: string;
  author_name?: string;
  author_url?: string;
  thumbnail_url?: string;
  embed_product_id?: string;
  html?: string;
};

async function fromOembed(url: string): Promise<ResolveData> {
  const endpoint = `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`;
  const res = await fetch(endpoint, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: timeoutSignal(),
    cache: "no-store",
  });
  if (!res.ok) throw new UpstreamError(`oembed http ${res.status}`, res.status);
  const o = (await res.json()) as OembedJson;
  return {
    id: `oembed-${Date.now()}`,
    type: "video",
    title: o.title || "",
    author: o.author_name || "",
    username: "",
    avatar: "",
    cover: o.thumbnail_url || "",
    duration: 0,
    likes: 0,
    comments: 0,
    shares: 0,
    createdAt: "",
    video: { noWatermark: "", watermark: "", hd: "" },
    audio: "",
    images: [],
    source: "oembed",
    hdRequested: false,
  };
}

/* ------------------------------------------------------------------ */
/* Rantai resolve: tikwm -> worker -> oembed                           */
/* ------------------------------------------------------------------ */
export async function resolveTikTok(
  url: string,
  hd: boolean,
): Promise<{ data: ResolveData; warning?: string }> {
  let lastStatus = 502;
  const attempts: Array<() => Promise<ResolveData>> = [
    () => fromTikwm(url, hd),
    () => fromWorker(url, hd),
    () => fromOembed(url),
  ];
  for (let i = 0; i < attempts.length; i++) {
    try {
      const data = await attempts[i]();
      if (i === 2) {
        return {
          data,
          warning:
            "Unduhan langsung gagal dari penyedia gratis. Metadata dasar tetap ditampilkan. Coba lagi atau gunakan URL lain.",
        };
      }
      return { data };
    } catch (e) {
      if (e instanceof UpstreamError) lastStatus = e.status;
      else if (e instanceof Error && e.name === "TimeoutError") lastStatus = 504;
      /* lanjut ke provider berikutnya */
    }
  }
  throw new UpstreamError(`upstream ${lastStatus}`, lastStatus);
}

export { fromTikwm, fromWorker, fromOembed };
