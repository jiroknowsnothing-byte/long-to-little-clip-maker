import { useEffect, useState } from "react";
import { subtitleText, type Caption } from "@/lib/moments";

export function SubtitleTrack({ captions }: { captions: Caption[] }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!captions.length) { setUrl(""); return; }
    const next = URL.createObjectURL(new Blob([subtitleText(captions, "vtt")], { type: "text/vtt" }));
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [captions]);
  return url ? <track key={url} kind="subtitles" src={url} srcLang="en" label="English" default /> : null;
}