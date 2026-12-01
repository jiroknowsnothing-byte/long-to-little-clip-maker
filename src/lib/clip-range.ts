// Pure helpers for clip time ranges (seconds). Browser-safe, no FFmpeg imports.
export const MIN_CLIP_SEC = 0.5;

export function validateRange(start: number, end: number, duration: number): string | null {
  if (!Number.isFinite(duration) || duration <= 0) return "Load a video first.";
  if (!Number.isFinite(start) || !Number.isFinite(end)) return "Enter valid start and end times.";
  if (start < 0) return "Start time can't be negative.";
  if (end > duration + 0.001) return "End time is past the end of the video.";
  if (end - start < MIN_CLIP_SEC) return `Clips must be at least ${MIN_CLIP_SEC} seconds long.`;
  return null;
}

export function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const ss = s.toFixed(1).padStart(4, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

// Accepts "75", "75.5", "1:15", "1:15.5", "0:01:15".
export function parseTime(text: string): number {
  const parts = text.trim().split(":");
  if (parts.length === 0 || parts.length > 3 || parts.some((p) => p === "" || isNaN(Number(p)))) return NaN;
  return parts.reduce((acc, p) => acc * 60 + Number(p), 0);
}
