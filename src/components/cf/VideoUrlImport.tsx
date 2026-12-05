import { useEffect, useRef, useState } from "react";
import { ExternalLink, Link2, Loader2, Play, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { classifyVideoUrl, fetchVideoUrl, fetchYouTubeMetadata, type VideoLink, type YouTubeMetadata } from "@/lib/video-url";

export function VideoUrlImport({ onVideo, onUpload }: { onVideo: (file: File) => void; onUpload: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [youtube, setYoutube] = useState<Extract<VideoLink, { kind: "youtube" }> | null>(null);
  const [metadata, setMetadata] = useState<YouTubeMetadata | null>(null);
  const [metadataFailed, setMetadataFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [preview, setPreview] = useState(false);
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);

  let detected: VideoLink | null = null;
  try { if (text.trim()) detected = classifyVideoUrl(text); } catch { /* Validate on submit, not while typing. */ }

  const open = async () => {
    if (busy) return;
    setError(""); setYoutube(null); setMetadata(null); setMetadataFailed(false); setImageFailed(false); setPreview(false);
    let link: VideoLink;
    try { link = classifyVideoUrl(text); }
    catch (err) { setError(err instanceof Error ? err.message : String(err)); return; }
    const controller = new AbortController(); active.current = controller;
    setBusy(true);
    const timeout = setTimeout(() => controller.abort(), link.kind === "youtube" ? 10000 : 120000);
    try {
      if (link.kind === "youtube") {
        setYoutube(link);
        try { const data = await fetchYouTubeMetadata(link, controller.signal); if (!controller.signal.aborted) setMetadata(data); else setMetadataFailed(true); }
        catch { if (active.current === controller) setMetadataFailed(true); }
      } else {
        const file = await fetchVideoUrl(link.url, controller.signal);
        if (!controller.signal.aborted && active.current === controller) onVideo(file);
      }
    } catch (err) { if (active.current === controller) setError(err instanceof Error ? err.message : String(err)); }
    finally { clearTimeout(timeout); if (active.current === controller) { active.current = null; setBusy(false); } }
  };

  return <section className="space-y-4 border-t pt-4" aria-label="Import a video link">
    <form className="space-y-2" onSubmit={(event) => { event.preventDefault(); void open(); }}>
      <Label htmlFor="video-url">Or paste a video link</Label>
      <div className="flex flex-wrap gap-2">
        <Input id="video-url" type="text" inputMode="url" autoComplete="off" spellCheck={false} placeholder="YouTube link or https://example.com/video.mp4" value={text} disabled={busy}
          onChange={(event) => { setText(event.target.value); setError(""); setYoutube(null); setMetadata(null); setPreview(false); }} aria-describedby="video-link-help" className="min-w-0 basis-64 flex-1" required />
        <Button type="submit" disabled={busy || !text.trim()}>{busy ? <Loader2 className="animate-spin" /> : <Link2 />}{busy ? (youtube ? "Loading details…" : "Checking & downloading…") : detected?.kind === "youtube" ? "Preview YouTube" : "Open link"}</Button>
        {busy && <Button type="button" variant="outline" onClick={() => active.current?.abort()}><X /> Cancel</Button>}
      </div>
      <p id="video-link-help" className="text-xs text-muted-foreground">Direct HTTPS video files: download and clip when the host allows browser access. YouTube: preview only; upload your own permitted video file to clip.</p>
      {detected && !youtube && <p className="text-xs text-accent">{detected.kind === "youtube" ? "YouTube video link recognised · preview only" : "Video URL candidate · browser access and file type checked when opened"}</p>}
      {error && <div role="alert" className="space-y-2"><p className="break-words text-sm text-destructive">{error}</p><Button type="button" size="sm" variant="outline" onClick={onUpload}><UploadCloud /> Upload video instead</Button></div>}
    </form>
    {youtube && <article className="space-y-4 border-t pt-4" aria-label="YouTube video preview">
      <div className="flex items-start gap-4">
        {metadata?.thumbnail && !imageFailed && <img src={metadata.thumbnail} alt="YouTube video thumbnail" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="aspect-video w-28 shrink-0 rounded-lg object-cover sm:w-40" />}
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-accent">YouTube · preview only</p>
          <h2 className="break-words font-display text-lg font-semibold">{metadata?.title ?? "YouTube video"}</h2>
          {metadata?.author && <p className="break-words text-sm text-muted-foreground">{metadata.author}</p>}
          <p className="break-all text-xs text-muted-foreground">Video ID: {youtube.id}</p>
        </div>
      </div>
      {metadataFailed && <p role="status" className="text-xs text-muted-foreground">YouTube’s public title and thumbnail could not be loaded. Browser access or video restrictions may prevent details; this link’s format is valid, but availability is not confirmed.</p>}
      <p className="text-sm">No video file has been downloaded. Upload the matching video file you own or have permission to use before clipping or exporting.</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" onClick={onUpload}><UploadCloud /> Upload matching video</Button>
        {!preview && <Button type="button" variant="outline" onClick={() => setPreview(true)}><Play /> Load YouTube player</Button>}
        {preview && <Button type="button" variant="outline" onClick={() => setPreview(false)}><X /> Close player</Button>}
        <Button variant="ghost" asChild><a href={youtube.url} target="_blank" rel="noopener noreferrer"><ExternalLink /> Open on YouTube</a></Button>
      </div>
      {preview ? <div className="space-y-2"><iframe title="YouTube authorised video preview" src={`https://www.youtube-nocookie.com/embed/${youtube.id}`} className="aspect-video w-full rounded-lg border bg-muted" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /><p className="text-xs text-muted-foreground">YouTube controls playback. If embedding is disabled, the video is private, or playback is restricted, open it on YouTube instead.</p></div>
        : <p className="text-xs text-muted-foreground">Loading the official player connects to YouTube. Playback depends on the owner’s embedding permissions.</p>}
      <details className="border-t pt-3"><summary className="cursor-pointer text-sm font-medium">Captions & AI suggestions</summary><p className="mt-2 text-sm text-muted-foreground">ClipForge cannot automatically retrieve YouTube captions. YouTube’s official caption download requires owner-authorised access. After uploading the matching video, import an SRT file you are authorised to use in AI Best Moments, then find suggestions locally without retranscribing. Captions visible in the YouTube player are not imported into ClipForge.</p></details>
    </article>}
  </section>;
}