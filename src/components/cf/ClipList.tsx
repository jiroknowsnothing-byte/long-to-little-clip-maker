import { AlertTriangle, Download, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { clipFileName, formatBytes, useClipStore, type Clip } from "@/lib/clip-store";
import { formatTime } from "@/lib/clip-range";
import { SubtitleTrack } from "./SubtitleTrack";
import { subtitleText } from "@/lib/moments";

function ClipCard({ clip }: { clip: Clip }) {
  const { removeClip } = useClipStore();
  const dur = clip.end - clip.start;
  return (
    <div className="glass overflow-hidden rounded-2xl" data-testid="clip-card">
      <div className={`relative bg-muted ${clip.vertical ? "aspect-[9/16]" : "aspect-video"}`}>
        {clip.status === "done" && clip.url ? (
          <video src={clip.url} controls preload="metadata" className="h-full w-full object-contain"><SubtitleTrack captions={clip.captions ?? []} /></video>
        ) : clip.status === "error" ? (
          <div className="grid h-full place-items-center p-4 text-center text-xs text-destructive"><div><AlertTriangle className="mx-auto mb-2 h-5 w-5" />{clip.error}</div></div>
        ) : (
          <div className="grid h-full place-items-center p-6 text-center text-xs text-muted-foreground">
            <div className="w-full space-y-3">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary" />
              <p>{clip.status === "queued" ? "Waiting in queue…" : `Encoding ${Math.round(clip.progress * 100)}%`}</p>
              <Progress value={clip.progress * 100} aria-label="Export progress" />
            </div>
          </div>
        )}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-4">
        <div className="min-w-0">
          <p className="truncate font-medium">{formatTime(clip.start)} – {formatTime(clip.end)}</p>
          <p className="text-xs text-muted-foreground">{dur.toFixed(1)}s · {clip.vertical ? "9:16" : "Original"} · {formatBytes(clip.sizeBytes)}</p>
        </div>
        <div className="flex shrink-0 gap-1">
          {clip.status === "done" && clip.url && (
            <Button asChild size="icon" variant="secondary"><a href={clip.url} download={clipFileName(clip)} aria-label="Download clip"><Download /></a></Button>
          )}
          {clip.status === "done" && !!clip.captions?.length && <Button size="icon" variant="ghost" aria-label="Download subtitles" title="Download SRT subtitles" onClick={() => {
            const url = URL.createObjectURL(new Blob([subtitleText(clip.captions ?? [])], { type: "application/x-subrip" }));
            const link = document.createElement("a"); link.href = url; link.download = clipFileName(clip).replace(/\.mp4$/, ".srt"); link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}><Download /></Button>}
          <Button size="icon" variant="ghost" aria-label="Remove clip" onClick={() => removeClip(clip.id)} disabled={clip.status === "processing" || clip.status === "queued"}><Trash2 /></Button>
        </div>
      </div>
    </div>
  );
}

export function ClipList({ clips }: { clips: Clip[] }) {
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{clips.map((c) => <ClipCard key={c.id} clip={c} />)}</div>;
}
