import { Link } from "@tanstack/react-router";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span className={`relative grid place-items-center rounded-lg bg-brand shadow-glow ${className}`}>
      <svg viewBox="0 0 24 24" className="h-1/2 w-1/2 fill-primary-foreground" aria-hidden>
        <path d="M8 5l11 7-11 7z" />
      </svg>
    </span>
  );
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="ClipForge home">
      <LogoMark />
      <span className="font-display text-lg font-semibold tracking-tight">
        Clip<span className="text-brand">Forge</span>
      </span>
    </Link>
  );
}
