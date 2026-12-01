import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Captions, Check, Crop, Gauge, Scissors, Sparkles, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/cf/Logo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ClipForge — Turn Long Videos Into Viral Clips" },
      { name: "description", content: "AI finds the best moments in your long videos and turns them into ready-to-post shorts." },
      { property: "og:title", content: "ClipForge — Turn Long Videos Into Viral Clips" },
      { property: "og:description", content: "AI finds the best moments in your long videos and turns them into shorts." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Sparkles, title: "AI moment detection", text: "Finds hooks, punchlines and key insights across hours of footage." },
  { icon: Crop, title: "Smart reframing", text: "Keeps the speaker centered in 9:16, 1:1, 4:5 or 16:9." },
  { icon: Captions, title: "Animated subtitles", text: "Word-by-word captions styled for TikTok, Reels and Shorts." },
  { icon: Gauge, title: "Virality score", text: "Each clip gets a score so you post the strongest ones first." },
  { icon: Scissors, title: "Precise lengths", text: "Choose 15, 30, 45 or 60 second clips for every platform." },
  { icon: Wand2, title: "One-click export", text: "Download clips in HD, ready to upload anywhere." },
];

const plans = [
  { name: "Free", price: "$0", note: "forever", items: ["60 upload minutes / month", "720p exports", "Auto subtitles", "ClipForge watermark"], cta: "Start free", featured: false },
  { name: "Pro", price: "$29", note: "per month", items: ["600 upload minutes / month", "1080p exports, no watermark", "Custom subtitle styles", "Virality scores"], cta: "Go Pro", featured: true },
  { name: "Studio", price: "$79", note: "per month", items: ["2,000 upload minutes / month", "4K exports", "Brand kits & team seats", "Priority processing"], cta: "Choose Studio", featured: false },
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
          <Sparkles className="h-3.5 w-3.5 text-primary" /> AI-powered video clipping
        </div>
        <h1 className="animate-fade-up font-display text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
          Turn Long Videos Into <span className="text-brand">Viral Clips</span>
        </h1>
        <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg text-muted-foreground [animation-delay:120ms]">
          Upload a podcast, stream or webinar. ClipForge's AI finds the most engaging moments and turns them into captioned, perfectly framed shorts.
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
            <p className="pt-3 text-left text-xs text-muted-foreground">Illustration: highlighted segments become individual clips.</p>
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
        <h2 className="text-center font-display text-4xl font-bold tracking-tight">Simple pricing</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">Start free. Upgrade when you're ready to scale.</p>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {plans.map((p) => (
            <div key={p.name} className={`glass relative flex flex-col rounded-2xl p-7 ${p.featured ? "border-primary/50 shadow-glow" : ""}`}>
              {p.featured && <span className="absolute -top-3 left-7 rounded-full bg-brand px-3 py-0.5 text-xs font-medium">Most popular</span>}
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
