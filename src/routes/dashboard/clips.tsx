import { createFileRoute, Link } from "@tanstack/react-router";
import { Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useClipStore } from "@/lib/clip-store";

export const Route = createFileRoute("/dashboard/clips")({
  head: () => ({
    meta: [
      { title: "My Clips — ClipForge" },
      { name: "description", content: "All clips you've created with ClipForge." },
      { property: "og:title", content: "My Clips — ClipForge" },
      { property: "og:description", content: "All clips you've created with ClipForge." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MyClips,
});

function MyClips() {
  const { clips, projects } = useClipStore();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div><h1 className="font-display text-3xl font-bold tracking-tight">My Clips</h1><p className="mt-1 text-muted-foreground">Every clip you've generated.</p></div>
      {clips.length === 0 && (
        <div className="glass rounded-2xl py-20 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-primary/15 text-primary"><Film className="h-7 w-7" /></div>
          <p className="font-medium">No clips yet</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {projects.length > 0 ? `You have ${projects.length} project(s) waiting for the AI engine.` : "Upload your first video to start clipping."}
          </p>
          <Button asChild className="mt-6 bg-brand"><Link to="/dashboard/create">Create clips</Link></Button>
        </div>
      )}
    </div>
  );
}
