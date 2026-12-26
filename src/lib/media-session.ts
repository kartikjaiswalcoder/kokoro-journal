import { MOODS, type Mood } from "@/types";
import type { MusicTrack } from "./music";

const MOOD_ART_COLORS: Record<Mood, { bg1: string; bg2: string; petal: string; core: string }> = {
  happy: { bg1: "#fdf5f7", bg2: "#f0b3c9", petal: "#e98fae", core: "#c9547a" },
  excited: { bg1: "#fff6ec", bg2: "#f6c391", petal: "#ee9d55", core: "#c96f1d" },
  calm: { bg1: "#f3f8f3", bg2: "#bdd5bd", petal: "#8db88e", core: "#4f7d52" },
  okay: { bg1: "#f5f6f8", bg2: "#cfd4dc", petal: "#9aa3b2", core: "#5c6675" },
  sad: { bg1: "#f2f6fb", bg2: "#b4cbe9", petal: "#7fa7d8", core: "#436fa6" },
  anxious: { bg1: "#fdf3f2", bg2: "#f2b7ae", petal: "#e5897d", core: "#bf4c3f" },
};

const artCache = new Map<Mood, string>();

function getMoodArtwork(mood: Mood): string | null {
  if (typeof document === "undefined") return null;
  const cached = artCache.get(mood);
  if (cached) return cached;

  const palette = MOOD_ART_COLORS[mood];
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, palette.bg1);
  grad.addColorStop(1, palette.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const glow = ctx.createRadialGradient(size / 2, size / 2, 20, size / 2, size / 2, 220);
  glow.addColorStop(0, "rgba(255,255,255,0.65)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Five-petal Kokoro blossom centered on the cover
  ctx.save();
  ctx.translate(size / 2, size / 2);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -68, 42, 62, 0, 0, Math.PI * 2);
    ctx.fillStyle = palette.petal;
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.fillStyle = palette.core;
  ctx.fill();
  ctx.restore();

  const url = canvas.toDataURL("image/png");
  artCache.set(mood, url);
  return url;
}

type MediaHandlers = {
  onPlay: () => void;
  onPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeekTo: (seconds: number) => void;
};

const DESKTOP_TITLE_MAX = 32;

const DESKTOP_TITLE_MAX = 32;

function formatMediaTitle(title: string): string {
  if (typeof navigator === "undefined") return title;
  const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  if (isMobile || title.length <= DESKTOP_TITLE_MAX) return title;
  return `${title.slice(0, DESKTOP_TITLE_MAX).trimEnd()}...`;
}

export function syncMediaSession(
  mood: Mood,
  track: MusicTrack,
  playing: boolean,
  handlers: MediaHandlers,
) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  const moodLabel = MOODS.find((m) => m.key === mood)?.label ?? mood;
  const artworkUrl = getMoodArtwork(mood);

  ms.metadata = new MediaMetadata({
    title: formatMediaTitle(track.title),
    artist: track.artist ? `${track.artist} · ${moodLabel}` : moodLabel,
    album: "Kokoro Journal",
    artwork: artworkUrl
      ? [{ src: artworkUrl, sizes: "512x512", type: "image/png" }]
      : [],
  });
  ms.playbackState = playing ? "playing" : "paused";

  const safeSet = (action: MediaSessionAction, fn: MediaSessionActionHandler | null) => {
    try {
      ms.setActionHandler(action, fn);
    } catch {
      /* unsupported action on this browser */
    }
  };
  safeSet("play", () => handlers.onPlay());
  safeSet("pause", () => handlers.onPause());
  safeSet("previoustrack", () => handlers.onPrev());
  safeSet("nexttrack", () => handlers.onNext());
  safeSet("seekto", (details) => {
    if (typeof details.seekTime === "number") handlers.onSeekTo(details.seekTime);
  });
}

export function syncMediaPosition(current: number, duration: number, playing: boolean) {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  if (!Number.isFinite(duration) || duration <= 0) return;
  const clamped = Math.max(0, Math.min(current, duration));
  try {
    navigator.mediaSession.setPositionState({
      duration,
      playbackRate: playing ? 1 : 0,
      position: clamped,
    });
  } catch {
    /* ignore browsers that reject position updates */
  }
}

export function clearMediaSession() {
  if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  ms.metadata = null;
  ms.playbackState = "none";
  (["play", "pause", "previoustrack", "nexttrack", "seekto"] as MediaSessionAction[]).forEach((a) => {
    try {
      ms.setActionHandler(a, null);
    } catch {
      /* ignore */
    }
  });
}
