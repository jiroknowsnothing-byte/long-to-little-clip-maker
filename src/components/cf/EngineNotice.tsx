import { Info } from "lucide-react";

export function EngineNotice({ className = "" }: { className?: string }) {
  return (
    <div className={`flex gap-3 rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm ${className}`}>
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <p className="text-muted-foreground">
        <span className="font-medium text-foreground">AI processing isn't connected yet.</span> Your video and settings are saved for this session, but no clips are generated until the ClipForge engine is hooked up.
      </p>
    </div>
  );
}
