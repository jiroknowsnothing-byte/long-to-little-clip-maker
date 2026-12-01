import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Captions, Check, Crop, Gauge, Scissors, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/cf/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClipForge — Turn Long Videos Into Viral Clips" },
      { name: "description", content: "Free, in-browser video clipping. Trim, crop to 9:16 and export shorts. Your video never leaves your device." },
      { property: "og:title", content: "ClipForge — Turn Long Videos Into Viral Clips" },
      { property: "og:description", content: "Free, in-browser video clipping. Your video never leaves your device." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Scissors, title: "Frame-accurate trimming", text: "Pick exact start and end times, and make as many clips as you like from one video." },
  { icon: Crop, title: "Vertical 9:16 crop", text: "Center-crop any video to 1080x1920-ready vertical for TikTok, Reels and Shorts." },
  { icon: Gauge, title: "Runs on your device", text: "Processing uses FFmpeg inside your browser. Nothing is uploaded to a server." },
  { icon: Wand2, title: "MP4 export", text: "Download each finished clip as a standard MP4 file." },
  { icon: Captions, title: "Live progress", text: "See real encoding progress for every clip as it renders." },
  { icon: Sparkles, title: "AI highlights (later)", text: "Automatic highlight detection is planned. Today you choose the moments." },
];

const plans = [
  { name: "Free", price: "$0", note: "forever", items: ["Unlimited clips", "Trim and 9:16 crop", "MP4 downloads", "No uploads, no account"], cta: "Start clipping", featured: true },
];

function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-brand opacity-25 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="hidden gap-8 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">Features</a>
          <a href="#pricing" className="transition-colors hover:text-foreground">Pricing</a>
          <Link to="/dashboard" className="transition-colors hover:text-foreground">Dashboard</Link>
        </nav>
        <Button asChild size="sm" className="bg-brand shadow-glow">
          <Link to="/dashboard/create">Get Started</Link>
        </Button>
      </header>

      <section className="relative z-10 mx-auto max-w-4xl px-6 pb-24 pt-20 text-center">
        <div className="animate-fade-up mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Free · runs in your browser
        </div>
        <h1 className="animate-fade-up font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          Turn Long Videos Into <span className="text-brand">Viral Clips</span>
        </h1>
        <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg text-muted-foreground [animation-delay:120ms]">
          Open a podcast, stream or webinar, pick your best moments and export vertical shorts. Everything is processed on your own device.
        </p>
        <div className="animate-fade-up mt-10 flex flex-wrap justify-center gap-3 [animation-delay:220ms]">
          <Button asChild size="lg" className="bg-brand shadow-glow transition-transform hover:scale-[1.03]">
            <Link to="/dashboard/create">Get Started <ArrowRight /></Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="glass">
            <a href="#features">See features</a>
          </Button>
        </div>

        <div className="animate-fade-up relative mx-auto mt-20 max-w-3xl [animation-delay:320ms]">
          <div className="glass rounded-2xl p-4 shadow-glow">
            <div className="flex items-center gap-1.5 pb-3">
              <span className="h-2.5 w-2.5 rounded-full bg-muted" /><span className="h-2.5 w-2.5 rounded-full bg-muted" /><span className="h-2.5 w-2.5 rounded-full bg-muted" />
            </div>
            <div className="relative h-14 overflow-hidden rounded-lg bg-muted">
              <div className="absolute inset-y-0 left-[12%] w-[9%] rounded bg-primary/70" />
              <div className="absolute inset-y-0 left-[38%] w-[7%] rounded bg-accent/70" />
              <div className="absolute inset-y-0 left-[63%] w-[11%] rounded bg-primary/70" />
              <div className="absolute inset-y-0 left-[84%] w-[6%] rounded bg-accent/70" />
            </div>
            <p className="pt-3 text-left text-xs text-muted-foreground">Illustration: the segments you pick become individual clips.</p>
          </div>
        </div>
      </section>

      <section id="features" className="relative z-10 mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-center font-display text-4xl font-bold tracking-tight">Everything you need to go viral</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">From raw footage to post-ready shorts in one workflow.</p>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="glass group rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-primary/40">
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand/20 bg-primary/15 text-primary"><f.icon className="h-5 w-5" /></div>
              <h3 className="font-display text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="relative z-10 mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-center font-display text-4xl font-bold tracking-tight">Completely free</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">No plans, no limits, no sign-up.</p>
        <div className="mt-14 grid gap-5 max-w-sm mx-auto">
          {plans.map((p) => (
            <div key={p.name} className={`glass relative flex flex-col rounded-2xl p-7 ${p.featured ? "border-primary/50 shadow-glow" : ""}`}>
              {p.featured && <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-0.5 text-xs font-medium">Free forever</span>}
              <h3 className="font-display text-lg font-semibold">{p.name}</h3>
              <div className="mt-4 flex items-baseline gap-1.5"><span className="font-display text-4xl font-bold">{p.price}</span><span className="text-sm text-muted-foreground">{p.note}</span></div>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {p.items.map((i) => <li key={i} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-accent" />{i}</li>)}
              </ul>
              <Button asChild className={`mt-8 ${p.featured ? "bg-brand" : ""}`} variant={p.featured ? "default" : "secondary"}>
                <Link to="/dashboard/create">{p.cta}</Link>
              </Button>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 md:flex-row">
          <Logo />
          <nav className="flex gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#pricing" className="hover:text-foreground">Pricing</a>
            <Link to="/dashboard" className="hover:text-foreground">Dashboard</Link>
          </nav>
          <p className="text-sm text-muted-foreground">© 2026 ClipForge. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
