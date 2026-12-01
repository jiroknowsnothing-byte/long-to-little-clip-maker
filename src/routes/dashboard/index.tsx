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
  const { projects, clips } = useClipStore();
  const storage = projects.reduce((n, p) => n + (p.sizeBytes ?? 0), 0);
  const stats = [
    { label: "Projects", value: String(projects.length), icon: FolderOpen },
    { label: "Clips generated", value: String(clips.length), icon: Film },
    { label: "Minutes used", value: "0 / 60", icon: Clock },
    { label: "Uploaded this session", value: storage ? formatBytes(storage) : "0 MB", icon: HardDrive },
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Overview</h1>
        <p className="mt-1 text-muted-foreground">Your usage and recent projects.</p>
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
        <h2 className="font-display text-lg font-semibold">Recent projects</h2>
        {projects.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-muted-foreground">No projects yet. Upload a video to get started.</p>
            <Button asChild className="mt-4 bg-brand"><Link to="/dashboard/create">Create clips</Link></Button>
          </div>
        ) : (
          <ul className="mt-4 divide-y">
            {projects.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.clipLength}s clips · {p.aspect} · {new Date(p.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge variant="secondary">Awaiting AI engine</Badge>
                  <Button asChild size="sm" variant="ghost"><Link to="/dashboard/results" search={{ project: p.id }}>Open</Link></Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
