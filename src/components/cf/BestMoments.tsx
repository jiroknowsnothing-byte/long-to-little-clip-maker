import { useEffect, useRef, useState } from "react";
import { Captions, Download, Loader2, Play, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useClipStore } from "@/lib/clip-store";
import { formatTime, validateRange } from "@/lib/clip-range";
import { parseSrt, subtitleText, validCaptions, type Caption } from "@/lib/moments";

export function BestMoments({ vertical, subtitles, onPreview }: { vertical: boolean; subtitles: boolean; onPreview: (start: number, end: number) => void }) {
  const { video, captions, moments, setCaptions, setMoments, addClip } = useClipStore();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const stop = useRef<(() => void) | null>(null);
  const job = useRef(0);
  const srtInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    job.current += 1; stop.current?.(); setBusy(false); setStatus(""); setError("");
    return () => { job.current += 1; stop.current?.(); };
  }, [video?.file]);

  const analyse = async (rank: boolean) => {
    if (!video || busy || video.duration <= 0) return;
    const id = ++job.current;
    setBusy(true); setError("");
    if (rank) setMoments([]);
    try {
      const data: { audio?: Float32Array; captions: Caption[]; duration: number; rank: boolean } = { captions, duration: video.duration, rank };
      if (!captions.length) {
        setStatus("Extracting audio on this device…");
        const { extractAudio } = await import("@/lib/ffmpeg");
        data.audio = await extractAudio(video.file);
      }
      if (id !== job.current) return;
      const { startLocalAI } = await import("@/lib/local-ai");
      if (id !== job.current) return;
      stop.current = startLocalAI(data, (message) => {
        if (id !== job.current) return;
        if (message.type === "status") setStatus(message.message);
        if (message.type === "transcript") setCaptions(message.captions);
        if (message.type === "moments") setMoments(message.moments);
        if (message.type === "done") { setBusy(false); setStatus(rank ? "Analysis complete" : "Transcript ready"); }
        if (message.type === "error") { setBusy(false); setError(message.message); setStatus(""); }
      });
    } catch (e) { if (id === job.current) { setBusy(false); setError(e instanceof Error ? e.message : String(e)); } }
  };

  const editCaption = (index: number, patch: Partial<Caption>) => {
    setCaptions(captions.map((c, i) => i === index ? { ...c, ...patch } : c)); setMoments([]);
  };
  const invalidTranscript = captions.some((c) => validateRange(c.start, c.end, video?.duration ?? 0) !== null || !c.text.trim());
  const selected = moments.filter((m) => m.selected);
  const invalidSelection = selected.some((m) => validateRange(m.start, m.end, video?.duration ?? 0));

  return (
    <section className="space-y-5 border-t pt-6" aria-labelledby="best-moments-title">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="best-moments-title" className="flex items-center gap-2 font-display text-2xl font-semibold"><Sparkles className="h-5 w-5 text-primary" /> AI Best Moments</h2>
          <p className="mt-1 text-sm text-muted-foreground">English speech · Whisper + local language model · no video uploads</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={busy || !video?.duration || invalidTranscript} onClick={() => void analyse(false)}><Captions /> Generate subtitles</Button>
          <Button disabled={busy || !video?.duration || invalidTranscript} onClick={() => void analyse(true)}><Sparkles /> Find best moments</Button>
          {busy && <Button variant="outline" onClick={() => { job.current += 1; stop.current?.(); setBusy(false); setStatus("Analysis cancelled"); }}><X /> Cancel</Button>}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">AI models download from Hugging Face on first use and may take several minutes. A current desktop browser is recommended. Scores estimate transcript appeal, not future views; humour, visual action and context can be missed.</p>
      {status && <p role="status" className="flex items-center gap-2 break-words text-sm text-accent">{busy && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}{status}</p>}
      {error && <p role="alert" className="rounded-lg border border-destructive/40 p-3 text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" disabled={busy || !video?.duration} onClick={() => srtInput.current?.click()}><Captions /> Import SRT transcript</Button>
        {captions.length > 0 && <Button variant="ghost" size="sm" onClick={() => {
          const url = URL.createObjectURL(new Blob([subtitleText(captions)], { type: "application/x-subrip" }));
          const link = document.createElement("a"); link.href = url; link.download = "clipforge-transcript.srt"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        }} disabled={busy || invalidTranscript}><Download /> Transcript SRT</Button>}
      </div>
      <input ref={srtInput} type="file" accept=".srt" aria-label="Import SRT transcript" className="hidden" onChange={async (e) => {
        const file = e.target.files?.[0]; if (!file || !video) return;
        try {
          const imported = parseSrt(await file.text(), video.duration);
          if (!imported.length) throw new Error("No valid SRT cues were found within this video's duration.");
          setCaptions(imported); setMoments([]); setError(""); setStatus("Imported timestamped transcript");
        } catch (err) { setError(err instanceof Error ? err.message : String(err)); }
        e.target.value = "";
      }} />
      {captions.length > 0 && <details className="border-y py-3">
        <summary className="cursor-pointer text-sm font-medium">Transcript & subtitle editor ({captions.length} cues)</summary>
        <div className="mt-4 max-h-96 space-y-4 overflow-auto pr-2">
          {captions.map((c, index) => <div key={index} className="grid gap-2 border-b pb-4 sm:grid-cols-[100px_100px_minmax(0,1fr)]">
            <div><Label htmlFor={`cue-start-${index}`}>Start (s)</Label><Input id={`cue-start-${index}`} type="number" step="0.1" value={c.start} disabled={busy} onChange={(e) => editCaption(index, { start: Number(e.target.value) })} /></div>
            <div><Label htmlFor={`cue-end-${index}`}>End (s)</Label><Input id={`cue-end-${index}`} type="number" step="0.1" value={c.end} disabled={busy} onChange={(e) => editCaption(index, { end: Number(e.target.value) })} /></div>
            <div><Label htmlFor={`cue-text-${index}`}>Subtitle {index + 1}</Label><Textarea id={`cue-text-${index}`} value={c.text} disabled={busy} onChange={(e) => editCaption(index, { text: e.target.value })} /></div>
          </div>)}
        </div>
        {invalidTranscript && <p className="mt-2 text-sm text-destructive">Each cue needs text and valid times within the video, at least 0.5 seconds apart.</p>}
      </details>}
      {moments.length > 0 && <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium">{moments.length} suggested moments · {selected.length} selected</p>
          <Button disabled={busy || selected.length === 0 || invalidSelection || invalidTranscript} onClick={() => {
            for (const m of selected) addClip(m.start, m.end, vertical, subtitles);
            setMoments(moments.map((m) => ({ ...m, selected: false })));
          }}>Export selected ({selected.length})</Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {moments.map((m, index) => {
            const error = validateRange(m.start, m.end, video?.duration ?? 0);
            const patch = (p: Partial<typeof m>) => setMoments(moments.map((item) => item.id === m.id ? { ...item, ...p } : item));
            return <article key={m.id} className="glass min-w-0 space-y-3 rounded-lg p-4">
              <div className="flex items-center justify-between gap-3">
                <Label className="flex items-center gap-2"><Checkbox checked={m.selected} onCheckedChange={(checked) => patch({ selected: checked === true })} aria-label={`Select moment ${index + 1}`} />Moment {index + 1}</Label>
                <span className="shrink-0 text-sm font-semibold text-accent">AI score {m.score}/100</span>
              </div>
              <p className="text-xs text-muted-foreground">{formatTime(m.start)} – {formatTime(m.end)} · {Math.max(0, m.end - m.start).toFixed(1)}s</p>
              <p className="line-clamp-4 break-words text-sm">{m.text}</p>
              <p className="text-xs text-muted-foreground">{m.reason}</p>
              <div className="grid grid-cols-2 gap-3">
                <div><Label htmlFor={`moment-start-${m.id}`}>Start (s)</Label><Input id={`moment-start-${m.id}`} type="number" step="0.1" value={m.start} onChange={(e) => patch({ start: Number(e.target.value) })} /></div>
                <div><Label htmlFor={`moment-end-${m.id}`}>End (s)</Label><Input id={`moment-end-${m.id}`} type="number" step="0.1" value={m.end} onChange={(e) => patch({ end: Number(e.target.value) })} /></div>
              </div>
              {error && <p className="text-xs text-destructive">{error}</p>}
              <Button size="sm" variant="secondary" disabled={!!error} onClick={() => onPreview(m.start, m.end)}><Play /> Preview moment</Button>
              <p className="text-xs text-muted-foreground">Score refers to the original passage; timing edits do not rescore it.</p>
            </article>;
          })}
        </div>
      </>}
    </section>
  );
}