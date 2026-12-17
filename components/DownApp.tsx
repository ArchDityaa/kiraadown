"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import JSZip from "jszip";
import {
  Archive,
  ArrowUp,
  Clock,
  ClipboardPaste,
  Copy,
  Download,
  FileVideo,
  Flag,
  Github,
  Heart,
  Image as ImageIcon,
  Instagram,
  Loader2,
  MessageCircle,
  MonitorPlay,
  Music,
  Music2,
  Pin,
  PinOff,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Sun,
  Moon,
  Trash2,
  Upload,
  Zap,
  Menu,
  Plus,
  Link2,
  X,
  FolderOpen,
  BadgeCheck,
  CheckCircle2,
  Film,
  Info,
  Pause,
  Play,
} from "lucide-react";
import type { ResolveData, HistoryEntry } from "@/lib/types";

/* ---------------- konstanta (paritas perilaku) ---------------- */
const HISTORY_KEY = "kiraadown-riwayat-v1";
const THEME_KEY = "kiraadown-theme";
const MAX_HISTORY = 30;
const CLIENT_THROTTLE_MS = 1100;

const NAV = [
  { href: "#unduh", label: "Unduh" },
  { href: "#riwayat", label: "Riwayat" },
  { href: "#batas", label: "Batas gratis" },
  { href: "#faq", label: "FAQ" },
  { href: "#kontak", label: "Kontak" },
  { href: "/perkembangan", label: "Update" },
];

const FORMATS = [
  { title: "MP4 tanpa watermark", desc: "Bersih, siap repost dengan izin." },
  { title: "MP4 watermark", desc: "Cadangan bila versi bersih gagal." },
  { title: "MP4 HD", desc: "Resolusi tertinggi bila tersedia." },
  { title: "Foto satuan", desc: "Tiap frame slideshow." },
  { title: "ZIP semua foto", desc: "Dibuat di browser, hemat server." },
  { title: "MP3 audio", desc: "Suara untuk nada dering atau edit." },
];

const LIMITS = [
  { name: "TikWM API", lead: "1 permintaan per detik", rest: ", tanpa kunci dan tanpa kartu kredit" },
  { name: "Worker cadangan", lead: "Server publik gratis", rest: " dipakai bila TikWM sibuk" },
  { name: "TikTok oEmbed", lead: "Info dasar video", rest: ", nyaris tanpa batas jumlah" },
  { name: "Rate limit app", lead: "10 kali per menit per alamat IP", rest: "" },
  { name: "Vercel Hobby", lead: "100 GB bandwidth, fungsi maks 60 detik", rest: "" },
  { name: "Proxy file", lead: "Maks 120 MB per file", rest: ", tanpa simpan permanen" },
  { name: "Riwayat", lead: "30 entri", rest: " tersimpan di browser kamu" },
];

const FAQS = [
  {
    q: "Apakah benar gratis total?",
    a: "Ya. Hosting Vercel Hobby, framework Next.js, API TikWM gratis, oEmbed resmi, dan localStorage. Tidak ada database, storage, domain, atau API berbayar.",
  },
  {
    q: "Apakah perlu API key atau kartu kredit?",
    a: "Tidak. Semua provider yang dipakai tidak meminta kunci maupun kartu. Bila suatu saat TikWM meminta kunci, app tetap menampilkan metadata oEmbed.",
  },
  {
    q: "Bagaimana dengan Live Photo?",
    a: "Live Photo TikTok adalah foto plus klip gerak. Bila penyedia mengembalikan keduanya, KiraaDown menampilkan tombol unduh untuk tiap bagiannya.",
  },
  {
    q: "Apakah file saya disimpan?",
    a: "Tidak. Proxy hanya meneruskan byte dari CDN ke browser kamu lalu dilupakan. Riwayat hanya ada di browser kamu.",
  },
  {
    q: "Apakah video dikompres atau diturunkan kualitasnya?",
    a: "Tidak oleh KiraaDown. Proxy meneruskan byte persis dari CDN tanpa encode ulang, dan resolusi yang benar-benar terkirim ditampilkan di bawah pratinjau. Batasnya: varian tertinggi tetap ditentukan TikTok dan penyedia gratis, jadi HD berarti varian terbaik yang tersedia, bukan jaminan piksel identik dengan file asli kreator.",
  },
  {
    q: "Bolehkah mengunduh konten orang lain?",
    a: "Unduh untuk arsip pribadi atau konten milikmu sendiri. Hormati hak cipta dan ketentuan TikTok sebelum membagikan ulang.",
  },
];

const CONTACTS = [
  {
    href: "https://github.com/kiraadityaa",
    title: "GitHub @kiraadityaa",
    label: "GitHub",
    desc: "Buka issue untuk bug atau usulan fitur.",
    icon: Github,
  },
  {
    href: "https://wa.me/6281553362795?text=Halo%20KiraaDown%2C%20saya%20menemukan%20bug%20di%20aplikasi.",
    title: "WhatsApp +62 815-5336-2795",
    label: "WhatsApp",
    desc: "Chat langsung untuk bug mendesak.",
    icon: MessageCircle,
  },
  {
    href: "https://instagram.com/aaaditz_",
    title: "Instagram @aaaditz_",
    label: "Instagram",
    icon: Instagram,
    desc: "DM terbuka untuk saran santai.",
  },
  {
    href: "https://www.tiktok.com/@kiraadityaa",
    title: "TikTok @kiraadityaa",
    label: "TikTok",
    desc: "Komentar atau pesan di akun kreator.",
    icon: Music2,
  },
];

/* ---------------- helper ---------------- */
const compact = (n: number) =>
  new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const fmtDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(d);
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fmtDateTime = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : new Intl.DateTimeFormat("id-ID", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
      }).format(d);
};
const fmtDuration = (sec: number) =>
  sec > 0 ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}` : "-";

function extractUrl(raw: string): string {
  const m = raw.match(/https?:\/\/[^\s]+/i);
  return (m ? m[0] : raw).trim();
}

function cacheKey(url: string) {
  return `kiraadown-cache:${url}`;
}
function cacheGet(url: string): ResolveData | null {
  try {
    const raw = sessionStorage.getItem(cacheKey(url));
    return raw ? (JSON.parse(raw) as ResolveData) : null;
  } catch {
    return null;
  }
}
function cacheSet(url: string, data: ResolveData) {
  try {
    sessionStorage.setItem(cacheKey(url), JSON.stringify(data));
    sessionStorage.setItem(`kiraadown-cache-id:${data.id}`, url);
  } catch {
    /* sessionStorage penuh/dibatasi — abaikan */
  }
}

function trimHistory(entries: HistoryEntry[]): HistoryEntry[] {
  if (entries.length <= MAX_HISTORY) return entries;
  const sorted = [...entries].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(b.savedAt) - +new Date(a.savedAt),
  );
  return sorted.slice(0, MAX_HISTORY);
}

function proxyUrl(remote: string, filename?: string) {
  const q = new URLSearchParams({ url: remote });
  if (filename) q.set("filename", filename);
  return `/api/proxy?${q.toString()}`;
}

/* ---------------- komponen utama ---------------- */
export default function DownApp() {
  const [splash, setSplash] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState("#unduh");
  const [betaNoticeOpen, setBetaNoticeOpen] = useState(true);
  const [isDark, setIsDark] = useState(true);
  const [apiOk, setApiOk] = useState<boolean | null>(null);

  const [url, setUrl] = useState("");
  const [hd, setHd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [warning, setWarning] = useState("");
  const [result, setResult] = useState<ResolveData | null>(null);
  const [resultUrl, setResultUrl] = useState("");
  const [videoRes, setVideoRes] = useState("");
  const [previewIdx, setPreviewIdx] = useState(0);
  const [busy, setBusy] = useState("");
  const [playing, setPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [histLoaded, setHistLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [ringOn, setRingOn] = useState(false);
  const themeBusy = useRef(false);
  const lastResolveAt = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  /* splash + status API + service worker (setelah mount agar tidak hydration mismatch) */
  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1100);
    setIsDark(document.documentElement.classList.contains("dark"));
    fetch("/api/health")
      .then((r) => r.json())
      .then((j) => setApiOk(Boolean(j.ok)))
      .catch(() => setApiOk(false));
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  /* scroll-spy section aktif */
  useEffect(() => {
    const ids = NAV.filter((n) => n.href.startsWith("#")).map((n) => n.href.slice(1));
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0 },
    );
    for (const el of els) io.observe(el);
    return () => io.disconnect();
  }, []);

  /* tutup drawer mobile dengan Escape + kembalikan fokus ke tombol menu */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  /* riwayat: dibaca setelah mount (perbaikan hydration v1.2.0) */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setHistory(parsed as HistoryEntry[]);
      }
    } catch {
      /* abaikan data rusak */
    }
    setHistLoaded(true);
  }, []);
  useEffect(() => {
    if (!histLoaded) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      /* abaikan */
    }
  }, [history, histLoaded]);

  /* paste otomatis dari clipboard bila izin diberikan */
  const tryClipboard = useCallback(async (announce: boolean) => {
    try {
      const text = await navigator.clipboard.readText();
      if (text && /tiktok\.com/i.test(text)) {
        setUrl(extractUrl(text));
        if (announce) setNotice("Link dari clipboard ditempel otomatis.");
      } else if (announce) {
        setNotice("Clipboard tidak berisi link TikTok. Tempel manual dengan Ctrl+V.");
      }
    } catch {
      if (announce) {
        setNotice("Izin clipboard ditolak browser. Tempel manual dengan Ctrl+V.");
        inputRef.current?.focus();
      }
    }
  }, []);
  useEffect(() => {
    tryClipboard(false);
    // hanya sekali saat mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Ganti tema dengan animasi: reveal melingkar dari tombol tema
   * (View Transitions API) bila tersedia, fallback fade warna.
   * prefers-reduced-motion -> langsung tanpa animasi.
   */
  const toggleTheme = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (themeBusy.current) return;
    const next = !isDark;
    const apply = () => {
      setIsDark(next);
      document.documentElement.classList.toggle("dark", next);
      try {
        localStorage.setItem(THEME_KEY, next ? "dark" : "light");
        window.dispatchEvent(new Event("kiraadown-theme-change"));
      } catch {
        /* abaikan */
      }
    };
    setRingOn(true);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    themeBusy.current = true;
    try {
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };
      if (typeof doc.startViewTransition === "function") {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const r = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );
        const vt = doc.startViewTransition(() => flushSync(apply));
        await vt.ready;
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${r}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 700,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          } as KeyframeAnimationOptions,
        );
        await vt.finished.catch(() => undefined);
      } else {
        document.documentElement.classList.add("theme-fade-anim");
        apply();
        setTimeout(
          () => document.documentElement.classList.remove("theme-fade-anim"),
          650,
        );
      }
    } catch {
      apply();
    } finally {
      themeBusy.current = false;
    }
  };

  const focusForm = () => {
    document.getElementById("unduh")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => inputRef.current?.focus(), 350);
  };

  const addHistory = useCallback((data: ResolveData, sourceUrl: string) => {
    const entry: HistoryEntry = {
      id: data.id,
      url: sourceUrl,
      title: data.title,
      author: data.author,
      username: data.username,
      avatar: data.avatar,
      cover: data.cover,
      type: data.type,
      pinned: false,
      savedAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const existing = prev.find((e) => e.url === sourceUrl);
      const merged = existing
        ? prev.map((e) => (e.url === sourceUrl ? { ...e, ...entry, pinned: e.pinned } : e))
        : [entry, ...prev];
      return trimHistory(merged);
    });
  }, []);

  const doResolve = useCallback(
    async (rawUrl: string, hdFlag: boolean): Promise<ResolveData | null> => {
      const clean = extractUrl(rawUrl);
      if (!clean) {
        setError("URL tidak valid. Gunakan link TikTok (tiktok.com, vm.tiktok.com, vt.tiktok.com).");
        return null;
      }
      const wait = CLIENT_THROTTLE_MS - (Date.now() - lastResolveAt.current);
      if (wait > 0 && lastResolveAt.current > 0) await sleep(wait);
      lastResolveAt.current = Date.now();
      setLoading(true);
      setError("");
      setNotice("");
      setWarning("");
      try {
        const res = await fetch("/api/resolve", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: clean, hd: hdFlag }),
        });
        const j = await res.json().catch(() => ({}));
        if (res.status === 429) {
          const n = typeof j.retryAfterSec === "number" ? j.retryAfterSec : 60;
          setError(`Terlalu banyak permintaan. Coba lagi dalam ${n} detik.`);
          return null;
        }
        if (!res.ok || !j.data) {
          setError(j.error || "Gagal mengambil data. Coba lagi sebentar.");
          return null;
        }
        const data = j.data as ResolveData;
        cacheSet(clean, data);
        addHistory(data, clean);
        setPlaying(false);
        setResult(data);
        setResultUrl(clean);
        setVideoRes("");
        setPreviewIdx(0);
        if (j.warning) setWarning(String(j.warning));
        setTimeout(
          () => document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth", block: "start" }),
          60,
        );
        return data;
      } catch {
        setError("Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void doResolve(url, hd);
  };

  /* Unduhan via proxy: HEAD preflight ukuran -> >120MB buka CDN langsung */
  const downloadViaProxy = useCallback(
    async (remote: string, filename: string, label: string) => {
      setBusy(label);
      setNotice("");
      setError("");
      try {
        const head = await fetch(proxyUrl(remote, filename), { method: "HEAD" });
        if (head.status === 413) {
          window.open(remote, "_blank", "noopener");
          setNotice(
            "File lebih dari 120 MB, jadi dibuka langsung dari CDN di tab baru — bukan lewat proxy.",
          );
          return true;
        }
        if (!head.ok) throw new Error("head gagal");
        const a = document.createElement("a");
        a.href = proxyUrl(remote, filename);
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        return true;
      } catch {
        window.open(remote, "_blank", "noopener");
        setNotice("Proxy tidak bisa dipakai untuk file ini, dibuka langsung dari CDN.");
        return true;
      } finally {
        setBusy("");
      }
    },
    [],
  );

  const handleDownload = async (remote: string, filename: string, label: string) => {
    if (!result) return;
    const ok = await downloadViaProxy(remote, filename, label);
    if (ok) addHistory(result, resultUrl);
  };

  const downloadZip = async () => {
    if (!result || result.images.length === 0) return;
    setBusy("zip");
    setError("");
    setNotice("");
    try {
      const zip = new JSZip();
      let i = 0;
      for (const img of result.images) {
        i += 1;
        setNotice(`Menyiapkan ZIP… foto ${i} dari ${result.images.length}`);
        const r = await fetch(proxyUrl(img));
        if (!r.ok) throw new Error("foto gagal");
        const blob = await r.blob();
        zip.file(`foto-${String(i).padStart(2, "0")}.jpg`, blob);
      }
      const blob = await zip.generateAsync({ type: "blob" });
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objUrl;
      a.download = "kiraadown-semua-foto.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objUrl), 4000);
      addHistory(result, resultUrl);
      setNotice("ZIP semua foto berhasil dibuat di browser dan diunduh.");
    } catch {
      setError("Gagal membuat ZIP. Coba unduh foto satu per satu.");
    } finally {
      setBusy("");
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  };

  const copyInfo = async () => {
    if (!result) return;
    const text = `${result.title}\n@${result.username} (${result.author})\n${resultUrl}`;
    try {
      await navigator.clipboard.writeText(text);
      setNotice("Info disalin: judul, kreator, dan link siap ditempel untuk repost.");
    } catch {
      setError("Gagal menyalin info. Izin clipboard ditolak browser.");
    }
  };

  /* ---------------- riwayat ---------------- */
  const sortedHistory = [...history].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(b.savedAt) - +new Date(a.savedAt),
  );
  const q = query.trim().toLowerCase();
  const filtered = q
    ? sortedHistory.filter((e) =>
        [e.title, e.author, e.username, e.url].join(" ").toLowerCase().includes(q),
      )
    : sortedHistory;

  const openEntry = async (e: HistoryEntry) => {
    const cached = cacheGet(e.url);
    if (cached) {
      setResult(cached);
      setResultUrl(e.url);
      setWarning("");
      setError("");
      setPreviewIdx(0);
      document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    setUrl(e.url);
    const data = await doResolve(e.url, false);
    if (data) setUrl(e.url);
  };

  const lightningEntry = async (e: HistoryEntry) => {
    const cached = cacheGet(e.url);
    if (cached) {
      if (cached.type === "images") {
        setResult(cached);
        setResultUrl(e.url);
        setNotice("Slideshow dibuka dari cache sesi — semua foto dan tombol ZIP tetap bisa dipakai.");
        document.getElementById("hasil")?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      const target = cached.video.hd || cached.video.noWatermark;
      if (target) {
        await downloadViaProxy(target, cached.video.hd ? "kiraadown-hd.mp4" : "kiraadown-tanpa-watermark.mp4", "lightning");
        addHistory(cached, e.url);
        setNotice("Diunduh langsung dari cache sesi, tanpa resolve ulang (0 request tambahan).");
      }
      return;
    }
    setNotice("Cache sesi tidak ada, mengambil ulang dari API…");
    const data = await doResolve(e.url, false);
    if (data && data.type === "video" && data.video.noWatermark) {
      await downloadViaProxy(data.video.noWatermark, "kiraadown-tanpa-watermark.mp4", "lightning");
      addHistory(data, e.url);
    }
  };

  const togglePin = (target: HistoryEntry) =>
    setHistory((prev) =>
      trimHistory(prev.map((e) => (e.url === target.url ? { ...e, pinned: !e.pinned } : e))),
    );
  const removeEntry = (target: HistoryEntry) =>
    setHistory((prev) => prev.filter((e) => e.url !== target.url));
  const clearHistory = () => {
    if (window.confirm("Hapus semua riwayat di perangkat ini?")) setHistory([]);
  };

  const exportHistory = () => {
    const payload = { app: "KiraaDown", exportedAt: new Date().toISOString(), entries: history };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = `kiraadown-riwayat-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objUrl), 4000);
    setNotice(`Riwayat diekspor: ${history.length} entri (termasuk status pin).`);
  };

  const importHistory = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list: unknown[] = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.entries)
          ? parsed.entries
          : Array.isArray(parsed?.history)
            ? parsed.history
            : [];
      const seen = new Set(history.map((e) => e.url));
      const added: HistoryEntry[] = [];
      let skipped = 0;
      for (const item of list) {
        const it = item as Partial<HistoryEntry>;
        if (!it || typeof it.url !== "string" || !it.url || typeof it.title !== "string") {
          skipped += 1;
          continue;
        }
        if (seen.has(it.url)) {
          skipped += 1;
          continue;
        }
        seen.add(it.url);
        added.push({
          id: String(it.id || it.url),
          url: it.url,
          title: it.title,
          author: String(it.author || ""),
          username: String(it.username || ""),
          avatar: String(it.avatar || ""),
          cover: String(it.cover || ""),
          type: it.type === "images" ? "images" : "video",
          pinned: it.pinned === true,
          savedAt:
            typeof it.savedAt === "string" && !Number.isNaN(+new Date(it.savedAt))
              ? it.savedAt
              : new Date().toISOString(),
        });
      }
      if (added.length) setHistory((prev) => trimHistory([...added, ...prev]));
      setNotice(`Impor selesai: ${added.length} entri ditambahkan, ${skipped} dilewati (duplikat atau tidak valid).`);
    } catch {
      setError("File impor tidak valid. Gunakan JSON hasil ekspor KiraaDown.");
    }
  };


  const themeButton = (extraClass = "") => (
    <button
      type="button"
      onClick={(e) => void toggleTheme(e)}
      aria-label={isDark ? "Ganti ke tema terang" : "Ganti ke tema gelap"}
      title={isDark ? "Tema terang" : "Tema gelap"}
      className={`relative grid h-10 w-10 place-items-center rounded-full border border-black/15 transition hover:scale-105 hover:bg-black/5 active:scale-90 dark:border-white/20 dark:hover:bg-white/10 ${extraClass}`}
    >
      {ringOn && (
        <span
          aria-hidden
          onAnimationEnd={() => setRingOn(false)}
          className="theme-ring pointer-events-none absolute inset-0 rounded-full border-2 border-lime-500"
        />
      )}
      <Sun
        size={18}
        aria-hidden
        className={`absolute transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark ? "rotate-0 scale-100 opacity-100" : "rotate-180 scale-75 opacity-0"
        }`}
      />
      <Moon
        size={18}
        aria-hidden
        className={`absolute transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark ? "-rotate-180 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
        }`}
      />
    </button>
  );

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Splash */}
      <div
        aria-hidden={splash ? undefined : true}
        role={splash ? "status" : undefined}
        aria-label="Memuat KiraaDown"
        className={`fixed inset-0 z-[70] grid place-items-center bg-[#f2f0e8] transition-opacity duration-500 dark:bg-[#0d0f0c] ${
          splash ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="flex flex-col items-center px-6 text-center">
          <span className="splash-pop grid h-14 w-14 place-items-center rounded-[16px] bg-lime-500 font-mono text-2xl font-bold text-lime-950">
            K
          </span>
          <p className="splash-rise splash-rise-1 mt-4 text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            KiraaDown
          </p>
          <p className="splash-rise splash-rise-2 mt-1 font-mono text-[11px] uppercase tracking-[0.2em] text-neutral-500 dark:text-neutral-400">
            Menyiapkan unduhan
          </p>
          <div
            aria-hidden
            className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-black/10 dark:bg-white/15"
          >
            <div className="splash-bar h-full w-full rounded-full bg-lime-500" />
          </div>
        </div>
      </div>

      {/* Header */}
      <header
        className={`sticky top-0 z-50 backdrop-blur-md transition-colors ${
          scrolled || menuOpen
            ? "border-b border-black/10 bg-[#f2f0e8]/85 dark:border-white/10 dark:bg-[#0d0f0c]/85"
            : "border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <a href="#unduh" className="flex min-w-0 items-center gap-2.5" aria-label="KiraaDown ke atas">
            <span className="grid h-9 w-9 shrink-0 -rotate-3 place-items-center rounded-[12px] bg-lime-500 font-mono text-lg font-bold text-lime-950">
              K
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block font-bold tracking-tight">KiraaDown</span>
              <span className="hidden items-center gap-1.5 whitespace-nowrap font-mono text-[11px] opacity-70 sm:flex">
                <span
                  className={`inline-block h-1.5 w-1.5 animate-pulse rounded-full ${
                    apiOk === null
                      ? "bg-neutral-400"
                      : apiOk
                        ? "bg-emerald-500"
                        : "bg-red-500"
                  }`}
                />
                {apiOk === null ? "Menghubungi API" : apiOk ? "API aktif · Rp0" : "API bermasalah"}
              </span>
            </span>
          </a>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-1 rounded-full border border-black/10 bg-white/60 p-1 text-sm dark:border-white/15 dark:bg-white/5 lg:flex"
          >
            {NAV.map((n) => {
              const active = activeHref === n.href;
              return (
                <a
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "location" : undefined}
                  className={`whitespace-nowrap rounded-full px-3.5 py-1.5 font-medium transition ${
                    active
                      ? "bg-black/10 opacity-100 dark:bg-white/15"
                      : "opacity-75 hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
                  }`}
                >
                  {n.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={focusForm}
              className="btn-pill ml-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-lime-500 px-4 py-1.5 font-bold text-lime-950 transition hover:bg-lime-400"
            >
              <Download size={15} aria-hidden /> Mulai
            </button>
            {themeButton("ml-1 w-9 h-9")}
          </nav>

          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            {themeButton()}
            <button
              type="button"
              onClick={focusForm}
              className="btn-pill inline-flex items-center gap-1.5 whitespace-nowrap bg-lime-500 px-3.5 py-2 text-sm font-bold text-lime-950 transition hover:bg-lime-400"
            >
              <Download size={14} aria-hidden /> Mulai
            </button>

            <button
              ref={menuBtnRef}
              type="button"
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((v) => !v)}
              className="grid h-10 w-10 place-items-center rounded-full border border-black/15 transition hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
            >
              <span className="relative block h-[18px] w-[18px]" aria-hidden>
                <Menu
                  size={18}
                  className={`absolute inset-0 transition-all duration-300 ${
                    menuOpen ? "rotate-90 scale-75 opacity-0" : "rotate-0 scale-100 opacity-100"
                  }`}
                />
                <X
                  size={18}
                  className={`absolute inset-0 transition-all duration-300 ${
                    menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-75 opacity-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Panel menu mobile */}
        {menuOpen && (
          <>
            <div
              aria-hidden
              onClick={() => setMenuOpen(false)}
              className="menu-backdrop-in fixed inset-0 top-16 z-40 bg-black/25 backdrop-blur-[2px] lg:hidden"
            />
            <nav
              id="mobile-nav-drawer"
              aria-label="Menu mobile"
              className="menu-panel-in relative z-50 border-t border-black/10 bg-[#f2f0e8]/95 px-4 pb-4 pt-2 backdrop-blur-md dark:border-white/10 dark:bg-[#0d0f0c]/95 lg:hidden"
            >
              <ul className="space-y-1">
                {NAV.map((n, i) => {
                  const active = activeHref === n.href;
                  return (
                    <li
                      key={n.href}
                      className="menu-item-in"
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <a
                        href={n.href}
                        aria-current={active ? "location" : undefined}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition ${
                          active
                            ? "bg-lime-500/15 font-semibold text-lime-800 dark:bg-lime-400/15 dark:text-lime-300"
                            : "font-medium hover:bg-black/5 dark:hover:bg-white/10"
                        }`}
                      >
                        <span>{n.label}</span>
                        {active && <span className="h-1.5 w-1.5 rounded-full bg-lime-500" aria-hidden />}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </>
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl px-4">
        {betaNoticeOpen && (
          <div
            role="note"
            aria-label="Informasi versi beta"
            className="mt-4 flex w-fit max-w-full items-center gap-2.5 rounded-full border border-black/10 bg-white py-1.5 pl-4 pr-1.5 dark:border-white/10 dark:bg-[#141714]"
          >
            <p className="min-w-0 text-[13px] leading-5 text-neutral-600 dark:text-neutral-400">
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-lime-700 dark:text-lime-400">
                Beta · Rp0
              </span>{" "}
              Masih dikembangkan, tampilan bisa berubah.{" "}
              <a
                href="/perkembangan"
                className="font-semibold text-neutral-900 underline decoration-lime-600/60 underline-offset-2 transition hover:text-lime-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 dark:text-neutral-100 dark:decoration-lime-400/50 dark:hover:text-lime-300"
              >
                Catatan rilis
              </a>{" "}
              ·{" "}
              <a
                href="#kontak"
                className="font-semibold text-neutral-900 underline decoration-lime-600/60 underline-offset-2 transition hover:text-lime-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 dark:text-neutral-100 dark:decoration-lime-400/50 dark:hover:text-lime-300"
              >
                Lapor bug
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => setBetaNoticeOpen(false)}
              aria-label="Tutup notifikasi beta"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-neutral-500 transition hover:bg-black/5 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 dark:text-neutral-400 dark:hover:bg-white/10 dark:hover:text-neutral-100"
            >
              <X size={16} aria-hidden />
            </button>
          </div>
        )}

        {/* Hero / Unduh */}
        <section id="unduh" className="scroll-mt-24 pb-8 pt-8 md:pt-11">
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8">
            <div className="min-w-0">
              <h1 className="text-balance text-[clamp(2.35rem,9vw,3.75rem)] font-bold leading-[1.04] tracking-[-1.6px] md:tracking-[-2.4px]">
                Tempel link, <em className="font-semibold">pratinjau,</em> unduh.
              </h1>
              <p className="mt-4 max-w-[560px] text-base leading-[26px] text-[#101210]/70 dark:text-[#eef2e4]/75">
                Video tanpa watermark, slideshow foto, dan audio MP3 dalam satu tempat.
              </p>
              <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] leading-4 text-neutral-600 dark:text-neutral-400">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-lime-500" />
                  Tanpa akun
                </span>
                <span aria-hidden className="opacity-40">·</span>
                <span>Riwayat hanya di perangkatmu</span>
                <span aria-hidden className="opacity-40">·</span>
                <span>Rp0</span>
              </p>

              <form onSubmit={onSubmit} className="mt-6 max-w-[640px]">
                <label htmlFor="tiktok-url" className="sr-only">
                  Link TikTok
                </label>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative min-w-0 flex-1">
                    <Link2 size={16} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      ref={inputRef}
                      id="tiktok-url"
                      type="url"
                      inputMode="url"
                      autoComplete="off"
                      placeholder="Tempel link TikTok di sini…"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onFocus={() => void tryClipboard(false)}
                      className="h-[52px] w-full rounded-[14px] border border-black/15 bg-white py-[14px] pl-10 pr-4 text-base leading-[22.5px] shadow-sm outline-none transition placeholder:text-[#101210]/40 focus:border-lime-600 focus:ring-2 focus:ring-lime-500/40 sm:text-[15px] dark:border-white/15 dark:bg-[#141714] dark:text-[#eef2e4] dark:placeholder:text-[#eef2e4]/40 dark:focus:border-lime-400"
                    />
                  </div>
                  <div className="contents">
                    <button
                      type="button"
                      onClick={() => void tryClipboard(true)}
                      className="btn-pill inline-flex h-12 items-center justify-center gap-1.5 border border-black/20 bg-transparent px-4 text-sm font-semibold leading-5 transition hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 sm:h-[52px] sm:shrink-0 dark:border-white/20 dark:hover:bg-white/10"
                    >
                      <ClipboardPaste size={15} aria-hidden /> Tempel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-pill inline-flex h-12 items-center justify-center gap-1.5 bg-lime-500 px-6 text-sm font-bold leading-5 text-lime-950 shadow-sm transition hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 disabled:cursor-not-allowed disabled:opacity-50 sm:h-[52px] sm:shrink-0 dark:focus-visible:outline-lime-400"
                    >
                      {loading ? (
                        <>
                          <Loader2 size={15} className="animate-spin" aria-hidden /> Mengambil…
                        </>
                      ) : (
                        <>
                          <Download size={15} aria-hidden /> Ambil
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="mt-3 flex flex-col gap-2 sm:mt-3.5 sm:flex-row sm:items-center sm:gap-4">
                  <label
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-500 sm:w-auto sm:justify-start sm:gap-2.5 ${
                      hd
                        ? "border-lime-600/40 bg-lime-500/15 dark:border-lime-400/35 dark:bg-lime-400/15"
                        : "border-black/15 bg-white/70 hover:bg-white dark:border-white/15 dark:bg-white/[0.04] dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    <span
                      className={`text-[13px] font-medium leading-5 ${
                        hd ? "text-lime-900 dark:text-lime-100" : "text-neutral-700 dark:text-neutral-200"
                      }`}
                    >
                      Minta HD bila tersedia
                    </span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={hd}
                      onChange={(e) => setHd(e.target.checked)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden
                      className="relative h-6 w-11 shrink-0 rounded-full bg-neutral-300 transition peer-checked:bg-lime-500 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime-600 dark:bg-neutral-700 dark:peer-checked:bg-lime-400 dark:peer-focus-visible:outline-lime-300"
                    >
                      <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform [input:checked~span>span]:translate-x-5" />
                    </span>
                  </label>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-4 text-[#101210]/65 dark:text-[#eef2e4]/65">
                      Salin link lewat tombol Bagikan di TikTok.
                    </p>
                    <p className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 font-mono text-[11px] leading-4 text-neutral-500 sm:hidden dark:text-neutral-400">
                      <span>tiktok.com</span>
                      <span>vm.tiktok.com</span>
                      <span>vt.tiktok.com</span>
                      <span>m.tiktok.com</span>
                    </p>
                    <p className="mt-1 hidden font-mono text-[11px] leading-4 text-neutral-500 sm:block dark:text-neutral-400">
                      tiktok.com · vm.tiktok.com · vt.tiktok.com · m.tiktok.com
                    </p>
                  </div>
                </div>
              </form>
            </div>

            {result ? (
              <aside aria-label="Ringkasan hasil" className="rounded-2xl border border-[#e2ded2] bg-white p-5 dark:border-[#262b24] dark:bg-[#141714]">
                <p className="flex items-center gap-2 font-mono text-[11px] uppercase leading-4 tracking-[0.18em] opacity-70">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-lime-500" aria-hidden />
                  Sumber: {result.source} · {result.type === "video" ? "Video" : "Images"}
                </p>
                <div className="mt-3 flex items-start gap-3">
                  {result.cover || result.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={result.type === "images" ? result.images[0] || result.cover : result.cover}
                      alt="Thumbnail konten TikTok"
                      className="h-16 w-16 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-black/5 dark:bg-white/5">
                      <Music2 size={22} className="opacity-40" aria-hidden />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-bold leading-snug">{result.title || "Tanpa judul"}</p>
                    <p className="mt-1 truncate text-xs opacity-60">
                      {result.author}
                      {result.username ? ` (@${result.username})` : ""}
                    </p>
                    <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] leading-4 opacity-60">
                      <span>Suka {compact(result.likes)}</span>
                      <span>Komen {compact(result.comments)}</span>
                      <span>Bagikan {compact(result.shares)}</span>
                    </p>
                    <p className="text-[11px] leading-4 opacity-60">Durasi {fmtDuration(result.duration)}</p>
                  </div>
                </div>
              </aside>
            ) : (
              <aside aria-label="Cara pakai" className="min-w-0 rounded-2xl border border-dashed border-[#d8d3c4] bg-white/60 p-5 dark:border-[#262b24] dark:bg-[#141714]/60">
                <p className="font-mono text-[11px] uppercase leading-4 tracking-[0.18em] text-neutral-500 dark:text-neutral-400">
                  Cara pakai
                </p>
                <h2 className="mt-2 text-xl font-bold leading-6 tracking-tight [text-wrap:balance]">
                  Tiga langkah, langsung beres.
                </h2>
                <ol className="relative mt-4 space-y-3.5">
                  <span
                    aria-hidden
                    className="absolute bottom-3 left-[15px] top-3 w-px bg-black/10 dark:bg-white/10"
                  />
                  {[
                    "Salin link dari aplikasi TikTok lewat tombol Bagikan.",
                    "Tempel di kolom link. Izin clipboard membuat ini otomatis.",
                    "Tekan Ambil, cek pratinjau, pilih format unduhan.",
                  ].map((step, i) => (
                    <li key={step} className="relative flex items-start gap-3.5">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime-500 font-mono text-xs font-bold text-lime-950">
                        {i + 1}
                      </span>
                      <span className="min-w-0 flex-1 pt-1 text-sm leading-5 text-neutral-700 [text-wrap:pretty] dark:text-neutral-300">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 flex gap-2.5 border-t border-black/10 pt-4 dark:border-white/10">
                  <Info
                    size={16}
                    className="mt-0.5 shrink-0 text-lime-700 dark:text-lime-400"
                    aria-hidden
                  />
                  <p className="min-w-0 flex-1 text-xs leading-[19px] text-neutral-600 [text-wrap:pretty] dark:text-neutral-400">
                    <strong className="font-semibold text-neutral-900 dark:text-neutral-100">
                      Live Photo:
                    </strong>{" "}
                    foto dan klip geraknya ditampilkan keduanya bila tersedia, jadi tidak ada yang hilang.
                  </p>
                </div>
              </aside>
            )}
          </div>

          <div aria-live="polite">
            {error && (
              <p className="mt-4 max-w-3xl rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
            {notice && (
              <p className="mt-4 max-w-3xl rounded-2xl border border-lime-600/30 bg-lime-500/10 px-4 py-3 text-sm font-medium text-lime-800 dark:text-lime-300">
                {notice}
              </p>
            )}
            {warning && (
              <div className="mt-4 flex max-w-3xl flex-wrap items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
                <span className="min-w-0 flex-1">{warning}</span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void doResolve(resultUrl || url, hd)}
                  className="btn-pill inline-flex items-center gap-1.5 bg-amber-500 px-3.5 py-1.5 font-bold text-amber-950 transition hover:bg-amber-400 disabled:opacity-50"
                >
                  <RotateCcw size={14} aria-hidden /> Coba lagi
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Format (selalu tampil) */}
{/* Hasil / pratinjau + unduhan */}
        {result && (
          <section id="hasil" className="scroll-mt-24 pt-5" aria-label="Hasil pratinjau">
            <div
              key={`${result.id}-${resultUrl}`}
              className="preview-in rounded-2xl border border-[#e2ded2] bg-white p-5 dark:border-[#262b24] dark:bg-[#141714]"
            >
              <div className="grid items-start gap-6 lg:grid-cols-[471px_minmax(0,1fr)]">
                {/* Kolom kiri: media */}
                <div className="min-w-0">
                  {result.type === "video" && result.video.noWatermark ? (
                    <>
                      <div className="relative aspect-[9/10] w-full overflow-hidden rounded-xl bg-black">
                        <video
                          ref={videoRef}
                          key={result.video.noWatermark}
                          src={result.video.noWatermark}
                          poster={result.cover || undefined}
                          controls
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-contain"
                          onClick={(e) => {
                            if (e.target === e.currentTarget) togglePlay();
                          }}
                          onLoadedMetadata={(e) => {
                            const v = e.currentTarget;
                            if (v.videoWidth) setVideoRes(`${v.videoWidth} x ${v.videoHeight}`);
                          }}
                          onPlay={() => setPlaying(true)}
                          onPause={() => setPlaying(false)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={togglePlay}
                        className="btn-pill mt-3 inline-flex h-[38px] items-center gap-2 border border-black/20 px-4 text-sm font-semibold leading-5 transition hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                      >
                        {playing ? <Pause size={15} aria-hidden /> : <Play size={15} aria-hidden />}
                        {playing ? "Jeda pratinjau" : "Putar pratinjau"}
                      </button>
                      {videoRes && (
                        <p className="mt-2 font-mono text-xs opacity-70">
                          Resolusi terkirim: {videoRes}
                        </p>
                      )}
                    </>
                  ) : result.images.length > 0 ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        {result.images.slice(0, 4).map((img, i) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={`${img}-${i}`}
                            src={img}
                            alt={`Foto slideshow ${i + 1}`}
                            className="aspect-[3/4] w-full rounded-xl bg-black object-cover"
                          />
                        ))}
                      </div>
                      <p className="mt-3 rounded-xl bg-black/[0.04] p-3 text-xs leading-[19px] opacity-80 dark:bg-white/[0.06]">
                        Slideshow foto — tidak ada video untuk diputar. Unduh foto satu per satu atau
                        lewat ZIP.
                      </p>
                    </>
                  ) : result.cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={result.cover}
                      alt={result.title || "Cover"}
                      className="aspect-[9/10] w-full rounded-xl bg-black object-cover"
                    />
                  ) : (
                    <div className="grid aspect-[9/10] w-full place-items-center rounded-xl bg-black/[0.04] dark:bg-white/[0.05]">
                      <Music2 size={44} className="opacity-30" aria-hidden />
                    </div>
                  )}
                </div>

                {/* Kolom kanan: siap diunduh + baris unduhan */}
                <div className="min-w-0">
                  <h2 className="flex items-center gap-2 text-[20px] font-bold leading-7 tracking-[-0.5px]">
                    <CheckCircle2 size={20} className="shrink-0 text-lime-600 dark:text-lime-400" aria-hidden />
                    Siap diunduh
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-sm leading-[22px] opacity-70">{result.title}</p>
                  <button
                    type="button"
                    onClick={() => void copyInfo()}
                    className="btn-pill mt-2.5 inline-flex h-[30px] items-center gap-1.5 border border-black/20 px-3.5 text-xs font-semibold leading-4 transition hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
                  >
                    <Copy size={13} aria-hidden /> Salin info
                  </button>

                  {result.type === "video" ? (
                    <div className="mt-4 space-y-2">
                      <DownloadRow
                        icon={<Film size={17} aria-hidden />}
                        title="Video tanpa watermark"
                        desc="MP4. Prioritas utama."
                        disabled={!result.video.noWatermark}
                        busy={busy === "nowm"}
                        delay={0}
                        onClick={() => void handleDownload(result.video.noWatermark, "kiraadown-tanpa-watermark.mp4", "nowm")}
                      />
                      <DownloadRow
                        icon={<BadgeCheck size={17} aria-hidden />}
                        title="Video dengan watermark"
                        desc="MP4 versi watermark resmi."
                        disabled={!result.video.watermark}
                        busy={busy === "wm"}
                        delay={70}
                        onClick={() => void handleDownload(result.video.watermark, "kiraadown-watermark.mp4", "wm")}
                      />
                      {result.hdRequested && (
                        <DownloadRow
                          icon={<MonitorPlay size={17} aria-hidden />}
                          title="Video HD"
                          desc={result.video.hd ? "MP4 resolusi tertinggi bila tersedia." : "Varian HD tidak tersedia untuk link ini."}
                          disabled={!result.video.hd}
                          busy={busy === "hd"}
                          delay={140}
                          onClick={() => void handleDownload(result.video.hd, "kiraadown-hd.mp4", "hd")}
                        />
                      )}
                      <DownloadRow
                        icon={<Music size={17} aria-hidden />}
                        title="Audio MP3"
                        desc="Suara latar konten."
                        disabled={!result.audio}
                        busy={busy === "audio"}
                        delay={210}
                        onClick={() => void handleDownload(result.audio, "kiraadown-audio.mp3", "audio")}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="mt-5 flex items-center justify-between gap-3">
                        <p className="flex items-center gap-2 text-sm font-semibold">
                          <ImageIcon size={16} aria-hidden /> {result.images.length} foto slideshow
                        </p>
                        <button
                          type="button"
                          onClick={() => void downloadZip()}
                          disabled={busy === "zip" || result.images.length === 0}
                          className="btn-pill inline-flex h-9 shrink-0 items-center gap-1.5 bg-lime-500 px-3.5 text-xs font-bold text-lime-950 transition hover:bg-lime-400 disabled:opacity-50"
                        >
                          {busy === "zip" ? (
                            <Loader2 size={14} className="animate-spin" aria-hidden />
                          ) : (
                            <Download size={14} aria-hidden />
                          )}
                          Unduh semua ZIP
                        </button>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {result.images.map((img, i) => (
                          <button
                            key={`${img}-${i}`}
                            type="button"
                            disabled={busy === `foto-${i}`}
                            onClick={() => void handleDownload(img, `kiraadown-foto-${i + 1}.jpg`, `foto-${i}`)}
                            aria-label={`Unduh foto ${i + 1}`}
                            className="group preview-row relative overflow-hidden rounded-lg disabled:opacity-60"
                            style={{ animationDelay: `${i * 40}ms` }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img}
                              alt={`Foto ${i + 1}`}
                              className="aspect-[3/4] w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                            <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/55 py-1.5 text-[10px] font-bold text-white opacity-0 transition group-hover:opacity-100">
                              <Download size={11} aria-hidden /> Foto {i + 1}
                            </span>
                          </button>
                        ))}
                      </div>
                      {result.video.noWatermark && (
                        <p className="mt-3 flex items-start gap-2 text-xs leading-[19px] opacity-70">
                          <Info size={14} className="mt-0.5 shrink-0 text-lime-600 dark:text-lime-400" aria-hidden />
                          Slideshow ini juga punya pasangan video dan audio. Unduh di bawah bila perlu.
                        </p>
                      )}
                      <div className="mt-3 space-y-2">
                        {result.video.noWatermark && (
                          <DownloadRow
                            icon={<FileVideo size={17} aria-hidden />}
                            title="Klip video slideshow"
                            desc="Versi gerak dari slideshow."
                            disabled={busy === "live"}
                            busy={busy === "live"}
                            delay={0}
                            onClick={() => void handleDownload(result.video.noWatermark, "kiraadown-slideshow.mp4", "live")}
                          />
                        )}
                        <DownloadRow
                          icon={<Music size={17} aria-hidden />}
                          title="Audio MP3"
                          desc="Suara latar slideshow."
                          disabled={!result.audio}
                          busy={busy === "audio"}
                          delay={70}
                          onClick={() => void handleDownload(result.audio, "kiraadown-audio.mp3", "audio")}
                        />
                      </div>
                    </>
                  )}
                  <p className="mt-4 text-xs leading-[19px] opacity-60">
                    File disalurkan lewat proxy KiraaDown agar tombol unduh bekerja di semua browser.
                    KiraaDown tidak menyimpan file di server.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

                </main>
        <section aria-label="Format unduhan" className="border-t border-black/10 dark:border-white/10">
          <div className="mx-auto grid w-full max-w-6xl items-start gap-6 px-4 py-10 lg:py-[53px] lg:grid-cols-[0.82fr_minmax(0,1fr)]">
            <div>
              <h2 className="text-2xl font-bold leading-8 tracking-[-0.6px]">Satu link, semua format.</h2>
              <p className="mt-1.5 max-w-md text-sm leading-5 opacity-70">
                Geser daftar format. Semua tombol unduh muncul setelah link berhasil dibaca, jadi
                kamu tidak perlu menebak.
              </p>
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:px-0">
              {FORMATS.map((f) => (
                <div
                  key={f.title}
                  className="w-[208px] shrink-0 snap-start rounded-2xl border border-[#e2ded2] bg-white p-4 dark:border-[#262b24] dark:bg-[#141714]"
                >
                  <p className="text-sm font-bold">{f.title}</p>
                  <p className="mt-1 text-xs leading-4 opacity-60">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4">

        <div className="grid items-start gap-10 pb-[41px] pt-7 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] lg:gap-8 lg:pb-0">
        {/* Riwayat */}
        <section id="riwayat" className="min-w-0 scroll-mt-24" aria-label="Riwayat perangkat">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
            <h2 className="text-2xl font-bold leading-8 tracking-[-0.6px]">Riwayat perangkat</h2>
            <div className="flex flex-wrap items-center gap-2">
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="btn-pill inline-flex h-[30px] items-center gap-1.5 border border-black/20 px-3 text-xs font-semibold leading-4 transition hover:bg-red-500/10 hover:text-red-600 dark:border-white/20 dark:hover:text-red-400"
                >
                  <Trash2 size={13} aria-hidden /> Hapus semua
                </button>
              )}
              <button
                type="button"
                onClick={exportHistory}
                disabled={history.length === 0}
                className="btn-pill inline-flex h-[30px] items-center gap-1.5 border border-black/20 px-3 text-xs font-semibold leading-4 transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/20 dark:hover:bg-white/10"
              >
                <Download size={13} aria-hidden /> Ekspor
              </button>
              <label className="btn-pill inline-flex h-[30px] cursor-pointer items-center gap-1.5 border border-black/20 px-3 text-xs font-semibold leading-4 transition hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10">
                <Upload size={13} aria-hidden /> Impor
                <input
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  onChange={(e) => {
                    void importHistory(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </div>
          <p className="mt-1.5 text-sm leading-5 opacity-60">
            Tersimpan di localStorage browser. Maksimal 30 entri. Tanpa database, tanpa akun.
          </p>

          {history.length > 0 && (
            <div className="mt-4 space-y-2">
              <div className="relative w-full">
                <Search
                  size={16}
                  aria-hidden
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
                />
                <label htmlFor="history-search" className="sr-only">
                  Cari riwayat
                </label>
                <input
                  id="history-search"
                  type="search"
                  placeholder="Cari judul, kreator, username, atau link…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ded2] bg-white py-2.5 pl-10 pr-9 text-sm outline-none transition placeholder:text-neutral-400 focus:border-lime-600 focus:ring-2 focus:ring-lime-500/30 dark:border-[#262b24] dark:bg-[#141714] dark:focus:border-lime-400"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 transition hover:bg-black/5 hover:text-neutral-700 dark:hover:bg-white/10 dark:hover:text-neutral-200"
                  >
                    <X size={14} aria-hidden />
                  </button>
                )}
              </div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {filtered.length} dari {history.length} entri
              </p>
            </div>
          )}

          {filtered.length === 0 ? (
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-dashed border-[#d8d3c4] bg-white/60 p-5 text-sm leading-5 text-neutral-600 dark:border-[#262b24] dark:bg-[#141714]/60 dark:text-neutral-400">
              <Clock size={18} className="mt-0.5 shrink-0 opacity-60" aria-hidden />
              <p>
                {history.length === 0
                  ? "Belum ada riwayat. Setiap unduhan sukses tercatat di sini dan bisa dibuka ulang dengan satu klik."
                  : "Tidak ada riwayat yang cocok dengan pencarian kamu."}
              </p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {filtered.map((e) => (
                <li
                  key={e.url}
                  className={`preview-row flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-xl border bg-white p-3 transition sm:flex-row sm:items-center sm:gap-3 dark:bg-[#141714] ${
                    e.pinned
                      ? "border-lime-600/35 dark:border-lime-400/25"
                      : "border-[#e2ded2] dark:border-[#262b24]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    {e.cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={e.cover} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                    ) : (
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-black/5 dark:bg-white/5">
                        {e.type === "images" ? (
                          <ImageIcon size={17} className="opacity-45" aria-hidden />
                        ) : (
                          <Film size={17} className="opacity-45" aria-hidden />
                        )}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold leading-5">{e.title || "Tanpa judul"}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-4 text-neutral-500 dark:text-neutral-400">
                        <span className="max-w-full truncate">{e.author}</span>
                        <span aria-hidden>·</span>
                        <span className="shrink-0">{fmtDateTime(e.savedAt)}</span>
                        {e.pinned && (
                          <span className="inline-flex items-center rounded-full bg-lime-500/15 px-1.5 py-px text-[10px] font-semibold text-lime-700 dark:bg-lime-400/15 dark:text-lime-400">
                            Disematkan
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-1.5 border-t border-black/5 pt-2 sm:justify-end sm:border-0 sm:pt-0 dark:border-white/5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => togglePin(e)}
                        aria-pressed={e.pinned}
                        aria-label={e.pinned ? "Lepas pin" : "Sematkan di atas"}
                        title={e.pinned ? "Lepas pin" : "Sematkan di atas"}
                        className={`grid h-8 w-8 place-items-center rounded-full border transition ${
                          e.pinned
                            ? "border-lime-600/30 bg-lime-500/10 text-lime-700 dark:border-lime-400/30 dark:bg-lime-400/10 dark:text-lime-400"
                            : "border-transparent text-neutral-500 hover:bg-black/5 dark:text-neutral-400 dark:hover:bg-white/10"
                        }`}
                      >
                        <Pin
                          size={14}
                          aria-hidden
                          fill={e.pinned ? "currentColor" : "none"}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => void lightningEntry(e)}
                        title="Unduh langsung dari cache sesi (tanpa resolve ulang)"
                        aria-label="Unduh langsung"
                        className="grid h-8 w-8 place-items-center rounded-full text-neutral-600 transition hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/10"
                      >
                        <Zap size={14} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEntry(e)}
                        aria-label={`Hapus ${e.title}`}
                        title="Hapus dari riwayat"
                        className="grid h-8 w-8 place-items-center rounded-full text-red-500/80 transition hover:bg-red-500/10 dark:text-red-400/80"
                      >
                        <Trash2 size={14} aria-hidden />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => void openEntry(e)}
                      className="btn-pill inline-flex h-[30px] items-center bg-lime-500 px-3.5 text-xs font-bold text-lime-950 transition hover:bg-lime-400"
                    >
                      Buka
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Batas gratis */}
        <section id="batas" className="scroll-mt-24" aria-label="Batas paket gratis">
          <div className="rounded-2xl border border-[#e2ded2] bg-white p-5 dark:border-[#262b24] dark:bg-[#141714]">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 className="text-2xl font-bold leading-8 tracking-[-0.6px]">Batas paket gratis</h2>
              <span className="font-mono text-[11px] leading-4 text-lime-700 dark:text-lime-400">Rp0 · tanpa daftar</span>
            </div>
            <p className="mt-1.5 text-sm leading-5 opacity-60">Jujur soal limit agar tidak kaget.</p>
            <dl className="mt-4">
              {LIMITS.map((l) => (
                <div key={l.name} className="flex flex-col gap-0.5 border-t border-black/10 py-2.5 sm:flex-row sm:items-baseline sm:gap-3 dark:border-white/10">
                  <dt className="shrink-0 font-mono text-xs font-semibold uppercase leading-4 tracking-[0.3px] text-neutral-600 sm:w-[150px] sm:pt-0.5 dark:text-neutral-300">{l.name}</dt>
                  <dd className="min-w-0 flex-1 text-[13px] leading-[21px] [text-wrap:pretty]">
                    <strong className="font-semibold">{l.lead}</strong>
                    {l.rest}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs leading-[19px] opacity-60">
              Bila TikWM sedang sibuk, app otomatis menampilkan metadata oEmbed plus tombol coba
              lagi. Fitur tanpa watermark bergantung pada penyedia gratis, jadi tidak dijamin 100
              persen setiap saat.
            </p>
          </div>
        </section>
        </div>

        {/* Kontak */}
        <section id="kontak" className="scroll-mt-24 pb-12 lg:pt-10" aria-label="Kontak">
          <div className="grid items-start gap-8 lg:grid-cols-[0.82fr_minmax(0,1fr)] lg:gap-6">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold leading-8 tracking-[-0.6px]">Nemu bug atau punya ide?</h2>
              <p className="mt-2 max-w-md text-sm leading-[22px] opacity-80">
                KiraaDown dirawat oleh kiraadityaa. Kirim link yang gagal, tangkapan layar, dan pesan
                error bila ada. Makin lengkap laporanmu, makin cepat diperbaiki.
              </p>
              <p className="mt-2 font-mono text-[11px] leading-4 opacity-60">
                WhatsApp aktif di jam wajar WIB. Kanal lain dibalas saat sempat.
              </p>
            </div>
            <ul className="min-w-0 space-y-2">
              {CONTACTS.map((c) => (
                <li key={c.href}>
                  <a href={c.href} target="_blank" rel="noreferrer" className="group flex items-center gap-3 rounded-xl border border-[#e2ded2] px-3 py-3 transition hover:bg-black/[0.03] dark:border-[#262b24] dark:hover:bg-white/[0.04]">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-lime-400 text-lime-950">
                      <c.icon size={17} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold lg:truncate">{c.title}</span>
                      <span className="block text-xs opacity-60 lg:truncate">{c.desc}</span>
                    </span>
                    <span className="btn-pill shrink-0 bg-neutral-900 px-3.5 py-1.5 text-xs font-bold leading-4 text-white transition group-hover:bg-lime-500 group-hover:text-lime-950 dark:bg-lime-400 dark:text-lime-950 dark:group-hover:bg-lime-300">Hubungi</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 pb-10" aria-label="Pertanyaan umum">
          <div className="grid items-start gap-6 lg:grid-cols-[0.82fr_minmax(0,1fr)] lg:gap-10">
            <div className="min-w-0">
              <h2 className="text-2xl font-bold leading-8 tracking-[-0.6px]">Pertanyaan umum</h2>
              <p className="mt-2 max-w-sm text-sm leading-[22px] text-neutral-600 dark:text-neutral-400">
                Jawaban singkat soal biaya, privasi file, dan kualitas unduhan.
              </p>
            </div>
            <ul className="min-w-0 space-y-2.5">
              {FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <li
                    key={f.q}
                    className={`rounded-2xl border bg-white transition-colors dark:bg-[#141714] ${
                      open
                        ? "border-lime-600/35 dark:border-lime-400/25"
                        : "border-[#e2ded2] dark:border-[#262b24]"
                    }`}
                  >
                    <h3>
                      <button
                        type="button"
                        id={`faq-q-${i}`}
                        aria-expanded={open}
                        aria-controls={`faq-a-${i}`}
                        onClick={() => setOpenFaq(open ? null : i)}
                        className="flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left text-[15px] font-semibold leading-5 outline-none transition hover:bg-black/[0.03] focus-visible:ring-2 focus-visible:ring-lime-500/50 dark:hover:bg-white/[0.04] sm:px-5 sm:py-4"
                      >
                        <span className="min-w-0">{f.q}</span>
                        <span
                          aria-hidden
                          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-transform duration-300 ${
                            open
                              ? "rotate-45 border-lime-600/30 bg-lime-500/10 text-lime-700 dark:border-lime-400/30 dark:bg-lime-400/10 dark:text-lime-300"
                              : "border-black/10 text-neutral-500 dark:border-white/15 dark:text-neutral-400"
                          }`}
                        >
                          <Plus size={16} />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={`faq-a-${i}`}
                      role="region"
                      aria-labelledby={`faq-q-${i}`}
                      aria-hidden={!open}
                      {...(!open ? { inert: true } : {})}
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="min-h-0 overflow-hidden">
                        <p className="px-4 pb-4 pt-0.5 text-sm leading-[22px] text-neutral-600 sm:px-5 sm:pb-5 dark:text-neutral-400">
                          {f.a}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer-animate-in bg-[#11140f] text-[#f4f5ef] dark:bg-[#080a08]">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
          <div className="grid gap-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(17rem,0.75fr)] lg:gap-16">
            <div>
              <a
                href="#unduh"
                aria-label="KiraaDown ke bagian unduh"
                className="group inline-flex items-center gap-3 rounded-[14px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-400"
              >
                <span className="grid h-12 w-12 shrink-0 -rotate-3 place-items-center rounded-[14px] bg-lime-500 font-mono text-xl font-bold text-lime-950 transition group-hover:-translate-y-0.5 group-hover:rotate-0">
                  K
                </span>
                <span>
                  <span className="block text-xl font-bold tracking-tight">KiraaDown</span>
                  <span className="mt-0.5 block text-xs text-[#aeb3a6]">Unduh TikTok tanpa ribet</span>
                </span>
              </a>

              <p className="mt-5 max-w-xl text-sm leading-6 text-[#c3c7bc] sm:text-[15px]">
                Tempel link, pratinjau, lalu unduh video, foto, atau audio. Gratis, tanpa akun, dan
                riwayat hanya tersimpan di perangkat kamu.
              </p>

              <div className="mt-5 inline-flex min-h-9 items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2">
                <span
                  aria-hidden
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    apiOk === null ? "bg-[#aeb3a6]" : apiOk ? "bg-lime-400" : "bg-red-400"
                  }`}
                />
                <span className="font-mono text-[11px] text-[#d9ddd2]">
                  {apiOk === null ? "Menghubungi server" : apiOk ? "Server aktif · Rp0" : "Server bermasalah"}
                </span>
              </div>
            </div>

            <nav aria-label="Navigasi footer" className="lg:border-l lg:border-white/10 lg:pl-10">
              <h2 className="text-xs font-semibold text-[#aeb3a6]">Jelajahi</h2>
              <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
                {NAV.map((n) => (
                  <li key={n.href + n.label}>
                    <a
                      href={n.href}
                      className="flex min-h-11 items-center border-b border-white/10 text-sm font-medium text-[#e7e9e2] transition hover:border-lime-400 hover:text-lime-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-400"
                    >
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="mt-9 border-t border-white/10 pt-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-xs font-semibold text-[#aeb3a6]">Ada bug atau ide?</h2>
                <p className="mt-1 text-sm text-[#d9ddd2]">Pilih kanal yang paling nyaman. Semua pesan dibaca.</p>
              </div>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:max-w-[38rem] lg:flex-1">
                {CONTACTS.map((c) => {
                  const Icon = c.icon;
                  return (
                    <li key={c.href}>
                      <a
                        href={c.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={c.title}
                        title={c.title}
                        className="group flex min-h-12 items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[#e7e9e2] transition hover:border-lime-400/50 hover:bg-lime-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400"
                      >
                        <Icon size={16} aria-hidden className="shrink-0 text-lime-300" />
                        <span className="min-w-0 truncate">{c.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="mt-7 flex flex-col-reverse items-start justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-xs leading-5 text-[#aeb3a6]">
              © {new Date().getFullYear()} KiraaDown · Gunakan dengan bijak, hormati kreator.
            </p>
            <button
              type="button"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "auto"
                    : "smooth",
                })
              }
              aria-label="Kembali ke atas"
              title="Kembali ke atas"
              className="btn-pill grid h-11 w-11 place-items-center rounded-xl bg-lime-500 text-lime-950 transition hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
            >
              <ArrowUp size={16} aria-hidden />
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
}

function DownloadRow({
  icon,
  title,
  desc,
  disabled,
  busy,
  delay = 0,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  disabled?: boolean;
  busy?: boolean;
  delay?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled || busy}
      onClick={onClick}
      style={{ animationDelay: `${delay}ms` }}
      className="preview-row group flex w-full items-center gap-3 rounded-xl border border-[#e2ded2] px-3 py-3 text-left transition hover:border-lime-500/60 hover:bg-lime-500/5 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#262b24] dark:hover:bg-lime-400/5"
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-lime-500/15 text-lime-700 transition group-hover:bg-lime-500 group-hover:text-lime-950 dark:text-lime-300">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-bold">{title}</span>
        <span className="block truncate text-xs opacity-60">{desc}</span>
      </span>
      <span className="btn-pill inline-flex h-7 shrink-0 items-center gap-1 bg-lime-500 px-3.5 text-xs font-bold text-lime-950 transition group-hover:bg-lime-400">
        {busy ? (
          <Loader2 size={12} className="animate-spin" aria-hidden />
        ) : (
          <Download size={12} aria-hidden />
        )}
        {busy ? "Menyiapkan" : "Unduh"}
      </span>
    </button>
  );
}
