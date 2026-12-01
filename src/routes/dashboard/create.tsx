import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CheckCircle2, Circle, Link2, Loader2, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { EngineNotice } from "@/components/cf/EngineNotice";
import { useClipStore, formatBytes, type AspectRatio, type ClipLength } from "@/lib/clip-store";

export const Route = createFileRoute("/dashboard/create")({
  head: () => ({
    meta: [
      { title: "Create Clips — ClipForge" },
      { name: "description", content: "Upload a video or paste a link and let ClipForge find the best moments." },
      { property: "og:title", content: "Create Clips — ClipForge" },
      { property: "og:description", content: "Upload a video or paste a link and let ClipForge find the best moments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: CreatePage,
});

const lengths: ClipLength[] = [15, 30, 45, 60];
const ratios: { value: AspectRatio; label: string; box: string }[] = [
  { value: "9:16", label: "Vertical", box: "h-7 w-4" },
  { value: "1:1", label: "Square", box: "h-6 w-6" },
  { value: "4:5", label: "Portrait", box: "h-7 w-5" },
  { value: "16:9", label: "Landscape", box: "h-4 w-7" },
];

type Step = "idle" | "reading" | "submitted";

function CreatePage() {
  const { addProject } = useClipStore();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [drag, setDrag] = useState(false);
  const [length, setLength] = useState<ClipLength>(30);
  const [aspect, setAspect] = useState<AspectRatio>("9:16");
  const [subs, setSubs] = useState(true);
  const [step, setStep] = useState<Step>("idle");

  const pick = (f: File | undefined) => {
    if (!f) return;
    if (!f.type.startsWith("video/")) { toast.error("Please choose a video file (MP4, MOV, WebM)."); return; }
    setFile(f); setUrl("");
  };

  const validUrl = (() => { try { return /^https?:$/.test(new URL(url).protocol); } catch { return false; } })();
  const canGenerate = (file || validUrl) && step === "idle";

  const generate = async () => {
    setStep("reading");
    const sourceUrl = file ? URL.createObjectURL(file) : url;
    await new Promise((r) => setTimeout(r, 600));
    const p = addProject({
      name: file ? file.name : url,
      source: file ? "upload" : "url",
      sourceUrl,
      ...(file ? { sizeBytes: file.size } : {}),
      clipLength: length, aspect, subtitles: subs,
    });
    setStep("submitted");
    toast.success("Project saved. Waiting for the AI engine.");
    navigate({ to: "/dashboard/results", search: { project: p.id } });
  };

  const steps = [
    { label: "Video added", done: !!(file || validUrl) },
    { label: "Settings chosen", done: !!(file || validUrl) },
    { label: "Project submitted", done: step === "submitted", active: step === "reading" },
    { label: "AI finds best moments", done: false, pending: true },
    { label: "Clips ready", done: false, pending: true },
  ];

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Create Clips</h1>
          <p className="mt-1 text-muted-foreground">Upload a long video and choose how your shorts should look.</p>
        </div>

        <div
          role="button" tabIndex={0} aria-label="Upload video"
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
          className={`glass cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition-all ${drag ? "border-primary bg-primary/10 shadow-glow" : "hover:border-primary/50"}`}
        >
          <input ref={inputRef} type="file" accept="video/*" className="hidden" data-testid="file-input" onChange={(e) => pick(e.target.files?.[0])} />
          {file ? (
            <div className="flex items-center justify-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-accent" />
              <div className="text-left"><p className="font-medium">{file.name}</p><p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p></div>
              <Button size="icon" variant="ghost" aria-label="Remove file" onClick={(e) => { e.stopPropagation(); setFile(null); }}><X /></Button>
            </div>
          ) : (
            <>
              <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary"><UploadCloud className="h-7 w-7" /></div>
              <p className="font-medium">Drag & drop your video here</p>
              <p className="mt-1 text-sm text-muted-foreground">or click to browse · MP4, MOV, WebM</p>
            </>
          )}
        </div>

        <div className="glass rounded-2xl p-5">
          <Label htmlFor="url" className="mb-2 flex items-center gap-2"><Link2 className="h-4 w-4" /> Or paste a video URL</Label>
          <Input id="url" placeholder="https://youtube.com/watch?v=..." value={url} onChange={(e) => { setUrl(e.target.value); if (e.target.value) setFile(null); }} />
          {url && !validUrl && <p className="mt-2 text-xs text-destructive">Enter a full link starting with https://</p>}
        </div>

        <div className="glass space-y-6 rounded-2xl p-5">
          <div>
            <p className="mb-3 text-sm font-medium">Clip length</p>
            <div className="grid grid-cols-4 gap-2">
              {lengths.map((l) => (
                <button key={l} onClick={() => setLength(l)} aria-pressed={length === l}
                  className={`rounded-xl border py-3 text-sm font-medium transition-all ${length === l ? "border-primary bg-primary/15 text-foreground shadow-glow" : "text-muted-foreground hover:border-primary/40"}`}>{l}s</button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">Aspect ratio</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ratios.map((r) => (
                <button key={r.value} onClick={() => setAspect(r.value)} aria-pressed={aspect === r.value}
                  className={`flex flex-col items-center gap-2 rounded-xl border py-3 text-xs transition-all ${aspect === r.value ? "border-primary bg-primary/15 shadow-glow" : "text-muted-foreground hover:border-primary/40"}`}>
                  <span className={`rounded-sm border-2 border-current ${r.box}`} />{r.value} · {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div><Label htmlFor="subs">Subtitles</Label><p className="text-xs text-muted-foreground">Burn animated captions into each clip</p></div>
            <Switch id="subs" checked={subs} onCheckedChange={setSubs} />
          </div>
        </div>

        <Button size="lg" disabled={!canGenerate} onClick={generate} className="w-full bg-brand shadow-glow">
          {step === "reading" ? <><Loader2 className="animate-spin" /> Submitting…</> : "Generate Clips"}
        </Button>
      </div>

      <aside className="space-y-4 lg:pt-[76px]">
        <div className="glass rounded-2xl p-5">
          <p className="mb-4 text-sm font-medium">Progress</p>
          <ol className="space-y-3">
            {steps.map((s) => (
              <li key={s.label} className="flex items-center gap-3 text-sm">
                {s.done ? <CheckCircle2 className="h-4 w-4 text-accent" /> : s.active ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                <span className={s.done ? "" : "text-muted-foreground"}>{s.label}</span>
                {s.pending && <span className="ml-auto text-[10px] uppercase tracking-wide text-muted-foreground">Not connected</span>}
              </li>
            ))}
          </ol>
        </div>
        <EngineNotice />
      </aside>
    </div>
  );
}
