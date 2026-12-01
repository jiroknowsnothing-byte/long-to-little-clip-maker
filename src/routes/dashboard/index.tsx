import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Film, FolderOpen, HardDrive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useClipStore, formatBytes } from "@/lib/clip-store";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Overview — ClipForge" },
      { name: "description", content: "Your ClipForge usage and recent projects." },
      { property: "og:title", content: "Overview — ClipForge" },
      { property: "og:description", content: "Your ClipForge usage and recent projects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Overview,
});

function Overview() {
  const { video, clips } = useClipStore();
  const done = clips.filter((c) => c.status === "done");
  const seconds = done.reduce((n, c) => n + (c.end - c.start), 0);
  const bytes = done.reduce((n, c) => n + (c.sizeBytes ?? 0), 0);
  const stats = [
    { label: "Video open", value: video ? "1" : "0", icon: FolderOpen },
    { label: "Clips exported", value: String(done.length), icon: Film },
    { label: "Seconds exported", value: seconds.toFixed(0), icon: Clock },
    { label: "Export size", value: bytes ? formatBytes(bytes) : "0 MB", icon: HardDrive },
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Overview</h1>
        <p className="mt-1 text-muted-foreground">This session. Nothing leaves your device.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between text-sm text-muted-foreground">{s.label}<s.icon className="h-4 w-4 text-primary" /></div>
            <p className="mt-3 font-display text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>
      <div className="glass rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold">Current video</h2>
        {!video ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No video open. Add one to start clipping.</p>
            <Button asChild className="mt-4 bg-brand"><Link to="/dashboard/create">Create clips</Link></Button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="min-w-0"><p className="truncate font-medium">{video.name}</p><p className="text-xs text-muted-foreground">{formatBytes(video.sizeBytes)}</p></div>
            <div className="flex shrink-0 items-center gap-3"><Badge variant="secondary">{clips.length} clip(s)</Badge><Button asChild size="sm" variant="ghost"><Link to="/dashboard/create">Open</Link></Button></div>
          </div>
        )}
      </div>
    </div>
  );
}
