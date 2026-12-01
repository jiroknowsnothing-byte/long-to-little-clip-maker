import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ClipForge" },
      { name: "description", content: "Manage your ClipForge profile and clip defaults." },
      { property: "og:title", content: "Settings — ClipForge" },
      { property: "og:description", content: "Manage your ClipForge profile and clip defaults." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [watermark, setWatermark] = useState(true);
  const [notify, setNotify] = useState(true);
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div><h1 className="font-display text-3xl font-bold tracking-tight">Settings</h1><p className="mt-1 text-muted-foreground">Profile and clip defaults.</p></div>
      <form className="glass space-y-5 rounded-2xl p-6" onSubmit={(e) => { e.preventDefault(); toast.success("Settings saved for this session."); }}>
        <div className="space-y-2"><Label htmlFor="name">Name</Label><Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></div>
        <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></div>
        <div className="flex items-center justify-between"><Label htmlFor="wm">ClipForge watermark</Label><Switch id="wm" checked={watermark} onCheckedChange={setWatermark} /></div>
        <div className="flex items-center justify-between"><Label htmlFor="nt">Email me when clips are ready</Label><Switch id="nt" checked={notify} onCheckedChange={setNotify} /></div>
        <Button type="submit" className="bg-brand">Save changes</Button>
      </form>
    </div>
  );
}
