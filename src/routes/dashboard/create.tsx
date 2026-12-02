import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Cpu, Link2, Loader2, RotateCcw, Scissors, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ClipList } from "@/components/cf/ClipList";
import { useClipStore, formatBytes } from "@/lib/clip-store";
import { formatTime, parseTime, validateRange } from "@/lib/clip-range";
import { BestMoments } from "@/components/cf/BestMoments";
import { SubtitleTrack } from "@/components/cf/SubtitleTrack";
import { fetchVideoUrl } from "@/lib/video-url";

export const Route = createFileRoute("/dashboard/create")({
  head: () => ({
    meta: [
      { title: "Create Clips — ClipForge" },
      { name: "description", content: "Find AI Best Moments, edit automatic subtitles, trim and export videos entirely on your device." },
      { property: "og:title", content: "Create Clips — ClipForge" },
      { property: "og:description", content: "Local AI moments, automatic subtitles and free browser video exports." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CreatePage,
});

type EngineState = "idle" | "loading" | "ready" | "error";

function TimeField({ id, label, value, onChange, onUsePlayhead }: { id: string; label: string; value: number; onChange: (n: number) => void; onUsePlayhead: () => void }) {
  const [text, setText] = useState(formatTime(value));
  useEffect(() => setText(formatTime(value)), [value]);
  return (
    <div>
      <Label htmlFor={id} className="mb-2 block">{label}</Label>
      <div className="flex gap-2">
        <Input id={id} value={text} onChange={(e) => setText(e.target.value)}
          onBlur={() => { const n = parseTime(text); if (Number.isNaN(n)) setText(formatTime(value)); else onChange(n); }}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()} />
        <Button type="button" variant="secondary" onClick={onUsePlayhead}>Use playhead</Button>
      </div>
    </div>
  );
}

function CreatePage() {
  const { video, clips, captions, setVideo, setDuration, addClip, reset } = useClipStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [drag, setDrag] = useState(false);
  const [range, setRange] = useState<[number, number]>([0, 0]);
  const [vertical, setVertical] = useState(true);
  const [engine, setEngine] = useState<EngineState>("idle");
  const [engineError, setEngineError] = useState("");
  const [subtitles, setSubtitles] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");
  const [urlBusy, setUrlBusy] = useState(false);
  const [urlError, setUrlError] = useState("");
  const urlAbort = useRef<AbortController | null>(null);
  const previewEnd = useRef<number | null>(null);
  useEffect(() => () => urlAbort.current?.abort(), []);

  const duration = video?.duration ?? 0;
  const [start, end] = range;
  const error = validateRange(start, end, duration);
  const videoClips = video ? clips.filter((c) => c.videoName === video.name) : [];

  const warmEngine = () => {
    if (engine === "loading" || engine === "ready") return;
    setEngine("loading");
    import("@/lib/ffmpeg").then((m) => m.loadFFmpeg())
      .then(() => setEngine("ready"))
      .catch((e: unknown) => { setEngine("error"); setEngineError(e instanceof Error ? e.message : String(e)); });
  };

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("video/")) { toast.error("Please choose a video file (MP4, MOV, WebM)."); return; }
    urlAbort.current?.abort(); setUrlError(""); previewEnd.current = null;
    setVideo(f); setRange([0, 0]); warmEngine();
  };

  const loadUrl = async () => {
    if (urlBusy) return;
    setUrlBusy(true); setUrlError("");
    const controller = new AbortController(); urlAbort.current = controller;
    const timeout = setTimeout(() => controller.abort(), 120000);
    try {
      const file = await fetchVideoUrl(videoUrl, controller.signal);
      if (!controller.signal.aborted) pick(file);
    } catch (e) { setUrlError(e instanceof Error ? e.message : String(e)); }
    finally { clearTimeout(timeout); setUrlBusy(false); }
  };

  const onMeta = () => {
    const d = videoRef.current?.duration ?? 0;
    if (!Number.isFinite(d) || d <= 0) { toast.error("Your browser couldn't read this video's duration."); return; }
    setDuration(d); setRange([0, Math.min(d, 30)]);
  };

  const playhead = () => videoRef.current?.currentTime ?? 0;
  const clamp = (n: number) => Math.max(0, Math.min(duration, n));
  const seek = (t: number) => { if (videoRef.current) videoRef.current.currentTime = t; };

  const exportNow = () => {
    if (error) return;
    addClip(start, end, vertical, subtitles);
    toast.success("Clip added to the export queue.");
  };

  const doReset = () => { urlAbort.current?.abort(); previewEnd.current = null; reset(); setRange([0, 0]); if (inputRef.current) inputRef.current.value = ""; };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Create Clips</h1>
          <p className="mt-1 text-muted-foreground">Everything runs on your device. Your video is never uploaded.</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground" data-testid="engine-status">
          <Cpu className="h-4 w-4 text-primary" />
          {engine === "idle" && "Video engine loads when you add a video"}
          {engine === "loading" && <><Loader2 className="h-3 w-3 animate-spin" /> Loading video engine (~30 MB, once)…</>}
          {engine === "ready" && <><CheckCircle2 className="h-3 w-3 text-accent" /> Video engine ready</>}
          {engine === "error" && <span className="text-destructive">Video engine failed to load</span>}
        </div>
      </div>

      {engine === "error" && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
          <p className="font-medium">FFmpeg couldn't load: {engineError}</p>
          <p className="mt-1 text-muted-foreground">It downloads from a free public CDN (jsDelivr) the first time. Check your connection or ad blocker, then retry.</p>
          <Button size="sm" variant="secondary" className="mt-3" onClick={warmEngine}>Retry</Button>
        </div>
      )}

      {!video ? (
        <div className="space-y-4">
        <div role="button" tabIndex={0} aria-label="Upload video"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          className={`glass cursor-pointer rounded-2xl border-2 border-dashed p-14 text-center transition-all ${drag ? "border-primary bg-primary/10 shadow-glow" : "hover:border-primary/50"}`}>
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary"><UploadCloud className="h-7 w-7" /></div>
          <p className="font-medium">Drag & drop your video here</p>
          <p className="mt-1 text-sm text-muted-foreground">or click to browse · MP4, MOV, WebM · best under ~1 GB</p>
        </div>
        <form className="space-y-2 border-t pt-4" onSubmit={(e) => { e.preventDefault(); void loadUrl(); }}>
          <Label htmlFor="video-url">Or paste a direct video URL</Label>
          <div className="flex flex-wrap gap-2">
            <Input id="video-url" type="url" placeholder="https://example.com/video.mp4" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} disabled={urlBusy} className="min-w-0 flex-1" required />
            <Button type="submit" disabled={urlBusy || !videoUrl.trim()}>{urlBusy ? <Loader2 className="animate-spin" /> : <Link2 />}{urlBusy ? "Downloading…" : "Open URL"}</Button>
            {urlBusy && <Button type="button" variant="outline" onClick={() => urlAbort.current?.abort()}><X /> Cancel</Button>}
          </div>
          <p className="text-xs text-muted-foreground">Public HTTPS video files only. The host must permit browser access. No YouTube pages, login, DRM, paywalls or streaming playlists.</p>
          {urlError && <p role="alert" className="break-words text-sm text-destructive">{urlError}</p>}
        </form>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="glass space-y-4 rounded-2xl p-4">
            <div className="relative overflow-hidden rounded-xl bg-muted">
              <video ref={videoRef} src={video.url} controls onLoadedMetadata={onMeta} onError={() => toast.error("This video cannot be decoded by your browser. Try an unprotected MP4 with H.264 video and AAC audio.")} onTimeUpdate={() => {
                if (previewEnd.current !== null && videoRef.current && videoRef.current.currentTime >= previewEnd.current) { videoRef.current.pause(); previewEnd.current = null; }
              }} className="max-h-[480px] w-full" data-testid="source-video"><SubtitleTrack captions={captions} /></video>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-sm">
              <p className="truncate font-medium">{video.name}</p>
              <p className="shrink-0 text-muted-foreground"><span data-testid="video-duration">{duration ? formatTime(duration) : "…"}</span> · {formatBytes(video.sizeBytes)}</p>
            </div>
            {duration > 0 && (
              <div className="space-y-2">
                <Slider min={0} max={duration} step={0.1} value={range} minStepsBetweenThumbs={1}
                  onValueChange={(v) => { const [a = 0, b = 0] = v; if (a !== start) seek(a); else if (b !== end) seek(b); setRange([a, b]); }} aria-label="Clip range" />
                <div className="flex justify-between text-xs text-muted-foreground"><span>0:00.0</span><span>{formatTime(duration)}</span></div>
              </div>
            )}
          </div>

          <div className="glass space-y-5 rounded-2xl p-5">
            <TimeField id="start" label="Start time" value={start} onChange={(n) => setRange([clamp(n), end])} onUsePlayhead={() => setRange([clamp(playhead()), end])} />
            <TimeField id="end" label="End time" value={end} onChange={(n) => setRange([start, clamp(n)])} onUsePlayhead={() => setRange([start, clamp(playhead())])} />
            <p className="text-sm text-muted-foreground">Clip length: <span className="font-medium text-foreground">{Math.max(0, end - start).toFixed(1)}s</span></p>
            <div className="flex items-center justify-between">
              <div><Label htmlFor="vertical">Crop to vertical 9:16</Label><p className="text-xs text-muted-foreground">Center crop, 720×1280 MP4</p></div>
              <Switch id="vertical" checked={vertical} onCheckedChange={setVertical} />
            </div>
            {error && duration > 0 && <p className="text-xs text-destructive">{error}</p>}
            <div className="flex items-center justify-between gap-3">
              <div><Label htmlFor="subtitles">Include edited subtitles</Label><p className="text-xs text-muted-foreground">MP4 subtitle track + SRT download</p></div>
              <Switch id="subtitles" checked={subtitles} onCheckedChange={setSubtitles} />
            </div>
            <Button size="lg" disabled={!!error} onClick={exportNow} className="w-full bg-brand shadow-glow"><Scissors /> Export clip</Button>
            <Button variant="outline" className="w-full" onClick={doReset}><RotateCcw /> Clear video & reset</Button>
            <p className="text-[11px] text-muted-foreground">Encoding runs on your computer, so it takes roughly 1–3× the clip's length. Keep this tab open.</p>
          </div>
        </div>
      )}
      <input ref={inputRef} type="file" accept="video/*" className="hidden" data-testid="file-input" onChange={(e) => pick(e.target.files?.[0])} />

      {video && <BestMoments vertical={vertical} subtitles={subtitles} onPreview={(a, b) => {
        const player = videoRef.current; if (!player) return;
        player.currentTime = a; previewEnd.current = b; player.scrollIntoView({ block: "center", behavior: "smooth" });
        void player.play().catch(() => toast.error("Press Play on the video to preview this moment."));
      }} />}

      {video && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-medium">Clips from this video ({videoClips.length})</p>
            {videoClips.length > 0 && <Link to="/dashboard/results" className="text-sm text-primary hover:underline">Open results</Link>}
          </div>
          {videoClips.length ? <ClipList clips={videoClips} /> : <p className="text-sm text-muted-foreground">Set a start and end time, then press Export clip. You can make as many clips as you like.</p>}
        </div>
      )}
    </div>
  );
}
