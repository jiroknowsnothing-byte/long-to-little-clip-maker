import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ClipList } from "@/components/cf/ClipList";
import { useClipStore } from "@/lib/clip-store";

export const Route = createFileRoute("/dashboard/results")({
  head: () => ({
    meta: [
      { title: "Results — ClipForge" },
      { name: "description", content: "Preview and download the clips you exported with ClipForge." },
      { property: "og:title", content: "Results — ClipForge" },
      { property: "og:description", content: "Preview and download the clips you exported with ClipForge." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Results,
});

function Results() {
  const { video, clips } = useClipStore();
  const list = video ? clips.filter((c) => c.videoName === video.name) : clips;
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="min-w-0">
        <h1 className="font-display text-3xl font-bold tracking-tight">Results</h1>
        <p className="mt-1 truncate text-muted-foreground">{video ? video.name : "Clips exported this session"}</p>
      </div>
      {list.length ? <ClipList clips={list} /> : (
        <div className="glass rounded-2xl py-20 text-center">
          <p className="font-medium">No clips exported yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Open a video, choose a start and end time, and export.</p>
          <Button asChild className="mt-6 bg-brand"><Link to="/dashboard/create">Create clips</Link></Button>
        </div>
      )}
      <p className="text-xs text-muted-foreground">Clips are kept in this tab's memory only. Download them before refreshing or closing the page.</p>
    </div>
  );
}
