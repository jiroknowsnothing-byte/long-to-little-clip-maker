import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { relativeCaptions, type Caption, type Moment } from "./moments";
import { validateRange } from "./clip-range";

// Everything lives in memory in the browser. Clips are real FFmpeg.wasm exports.
export interface SourceVideo { file: File; url: string; name: string; sizeBytes: number; duration: number }

export interface Clip {
  id: string;
  videoName: string;
  start: number;
  end: number;
  vertical: boolean;
  status: "queued" | "processing" | "done" | "error";
  progress: number;
  url?: string;
  sizeBytes?: number;
  error?: string;
  createdAt: number;
  captions?: Caption[];
}

interface Store {
  video: SourceVideo | null;
  clips: Clip[];
  captions: Caption[];
  moments: Moment[];
  setCaptions: (captions: Caption[]) => void;
  setMoments: (moments: Moment[]) => void;
  setVideo: (file: File) => void;
  setDuration: (d: number) => void;
  addClip: (start: number, end: number, vertical: boolean, subtitles?: boolean) => void;
  removeClip: (id: string) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function ClipStoreProvider({ children }: { children: ReactNode }) {
  const [video, setVideoState] = useState<SourceVideo | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [moments, setMoments] = useState<Moment[]>([]);
  const generation = useRef(0);
  const clipsRef = useRef<Clip[]>([]);
  clipsRef.current = clips;

  const patch = (id: string, p: Partial<Clip>) => setClips((prev) => prev.map((c) => (c.id === id ? { ...c, ...p } : c)));

  const clearClips = () => {
    generation.current += 1;
    clipsRef.current.forEach((c) => c.url && URL.revokeObjectURL(c.url));
    setClips([]);
  };

  const setVideo: Store["setVideo"] = (file) => {
    setCaptions([]); setMoments([]);
    setVideoState((prev) => { if (prev) URL.revokeObjectURL(prev.url); return { file, url: URL.createObjectURL(file), name: file.name, sizeBytes: file.size, duration: 0 }; });
  };

  const setDuration = (d: number) => setVideoState((v) => (v ? { ...v, duration: d } : v));

  const addClip: Store["addClip"] = (start, end, vertical, subtitles = false) => {
    if (!video || validateRange(start, end, video.duration)) return;
    const currentGeneration = generation.current;
    const exportCaptions = subtitles ? captions.map((c) => ({ ...c })) : [];
    const id = crypto.randomUUID();
    const file = video.file;
    setClips((prev) => [{ id, videoName: video.name, start, end, vertical, captions: relativeCaptions(exportCaptions, start, end), status: "queued", progress: 0, createdAt: Date.now() }, ...prev]);
    void import("./ffmpeg").then(({ exportClip }) =>
      exportClip(file, { start, end, vertical, captions: exportCaptions }, (p) => patch(id, { status: "processing", progress: p })),
    ).then((blob) => {
      if (currentGeneration !== generation.current) return;
      patch(id, { status: "done", progress: 1, url: URL.createObjectURL(blob), sizeBytes: blob.size });
    }).catch((e: unknown) => {
      patch(id, { status: "error", error: e instanceof Error ? e.message : "Export failed" });
    });
  };

  const removeClip = (id: string) => setClips((prev) => {
    const c = prev.find((x) => x.id === id); if (c?.url) URL.revokeObjectURL(c.url);
    return prev.filter((x) => x.id !== id);
  });

  const reset = () => {
    setCaptions([]); setMoments([]);
    setVideoState((prev) => { if (prev) URL.revokeObjectURL(prev.url); return null; });
    clearClips();
    void import("./ffmpeg").then((m) => m.forgetInput());
  };

  return <Ctx.Provider value={{ video, clips, captions, moments, setCaptions, setMoments, setVideo, setDuration, addClip, removeClip, reset }}>{children}</Ctx.Provider>;
}

export function useClipStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useClipStore must be inside ClipStoreProvider");
  return v;
}

export function formatBytes(n?: number) {
  if (!n) return "—";
  const mb = n / 1024 / 1024;
  return mb > 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(1)} MB`;
}

export function clipFileName(c: Clip) {
  const base = c.videoName.replace(/\.[^.]+$/, "").replace(/[^a-z0-9-_]+/gi, "-").slice(0, 40) || "clip";
  return `${base}_${c.start.toFixed(1)}-${c.end.toFixed(1)}s${c.vertical ? "_9x16" : ""}.mp4`;
}
