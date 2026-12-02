// Browser-only FFmpeg.wasm wrapper. All imports are dynamic so SSR/prerender never loads it.
// Uses the single-threaded core: it needs no SharedArrayBuffer, so no COOP/COEP headers,
// which static hosts like GitHub Pages cannot set.
import type { FFmpeg } from "@ffmpeg/ffmpeg";
import { relativeCaptions, subtitleText, type Caption } from "./moments";

const CORE_BASE = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";

let instance: Promise<FFmpeg> | null = null;
let loadedInput: { file: File; name: string } | null = null;
let queue: Promise<unknown> = Promise.resolve();

export function loadFFmpeg(): Promise<FFmpeg> {
  if (!instance) {
    instance = (async () => {
      const [{ FFmpeg }, { toBlobURL }] = await Promise.all([import("@ffmpeg/ffmpeg"), import("@ffmpeg/util")]);
      const ff = new FFmpeg();
      const { default: classWorkerURL } = await import("@ffmpeg/ffmpeg/worker?worker&url");
      await ff.load({
        classWorkerURL,
        coreURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, "text/javascript"),
        wasmURL: await toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, "application/wasm"),
      });
      return ff;
    })().catch((e) => { instance = null; throw e; });
  }
  return instance;
}

export interface ExportOptions { start: number; end: number; vertical: boolean; captions?: Caption[] }

async function ensureInput(ff: FFmpeg, file: File): Promise<string> {
  if (loadedInput?.file === file) return loadedInput.name;
  const { fetchFile } = await import("@ffmpeg/util");
  if (loadedInput) await ff.deleteFile(loadedInput.name).catch(() => {});
  const ext = (file.name.split(".").pop() ?? "mp4").replace(/[^a-z0-9]/gi, "") || "mp4";
  const name = `input.${ext}`;
  await ff.writeFile(name, await fetchFile(file));
  loadedInput = { file, name };
  return name;
}

function parseLogTime(msg: string): number | null {
  const m = /time=(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(msg);
  if (!m) return null;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

async function runExport(file: File, opts: ExportOptions, onProgress: (p: number) => void): Promise<Blob> {
  const ff = await loadFFmpeg();
  const inputName = await ensureInput(ff, file);
  const duration = opts.end - opts.start;
  const tail: string[] = [];
  const onLog = ({ message }: { message: string }) => {
    tail.push(message); if (tail.length > 15) tail.shift();
    const t = parseLogTime(message);
    if (t !== null) onProgress(Math.min(0.99, t / duration));
  };
  ff.on("log", onLog);
  const out = `clip-${Date.now()}.mp4`;
  const subtitles = relativeCaptions(opts.captions ?? [], opts.start, opts.end);
  const subtitleFile = "clip-subtitles.srt";
  const vf = opts.vertical
    ? ["-vf", "crop='min(iw,ih*9/16)':'min(ih,iw*16/9)',scale=720:1280,setsar=1"]
    : ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"];
  try {
    if (subtitles.length) await ff.writeFile(subtitleFile, new TextEncoder().encode(subtitleText(subtitles)));
    const code = await ff.exec([
      "-ss", opts.start.toFixed(3), "-i", inputName,
      ...(subtitles.length ? ["-i", subtitleFile, "-map", "0:v:0", "-map", "0:a?", "-map", "1:0", "-c:s", "mov_text", "-metadata:s:s:0", "language=eng"] : []),
      "-t", duration.toFixed(3),
      ...vf,
      "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out,
    ]);
    if (code !== 0) throw new Error(`FFmpeg exited with code ${code}: ${tail.slice(-3).join(" ")}`);
    const data = await ff.readFile(out);
    if (typeof data === "string" || data.byteLength === 0) throw new Error("FFmpeg produced an empty file.");
    onProgress(1);
    return new Blob([new Uint8Array(data)], { type: "video/mp4" });
  } finally {
    ff.off("log", onLog);
    await ff.deleteFile(out).catch(() => {});
    if (subtitles.length) await ff.deleteFile(subtitleFile).catch(() => {});
  }
}

// FFmpeg runs one command at a time, so exports are queued.
export function exportClip(file: File, opts: ExportOptions, onProgress: (p: number) => void): Promise<Blob> {
  const job = queue.then(() => runExport(file, opts, onProgress));
  queue = job.catch(() => {});
  return job;
}

export function forgetInput() {
  queue = queue.then(async () => {
    const prev = loadedInput; loadedInput = null;
    if (prev && instance) await (await instance).deleteFile(prev.name).catch(() => {});
  }).catch(() => {});
}

export function extractAudio(file: File): Promise<Float32Array> {
  const job = queue.then(async () => {
    const ff = await loadFFmpeg();
    const inputName = await ensureInput(ff, file);
    const out = "speech.pcm";
    try {
      const code = await ff.exec(["-i", inputName, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", "-f", "s16le", out]);
      if (code !== 0) throw new Error("Audio extraction failed. The video may have no readable audio track. Import an SRT transcript instead.");
      const data = await ff.readFile(out);
      if (typeof data === "string" || data.byteLength < 2) throw new Error("No audio samples were found in this video.");
      const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
      const audio = new Float32Array(Math.floor(data.byteLength / 2));
      for (let i = 0; i < audio.length; i++) audio[i] = view.getInt16(i * 2, true) / 32768;
      return audio;
    } finally { await ff.deleteFile(out).catch(() => {}); }
  });
  queue = job.catch(() => {});
  return job;
}
