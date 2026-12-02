import { validateRange } from "./clip-range";

export interface Caption { start: number; end: number; text: string }
export interface Moment { id: string; start: number; end: number; text: string; score: number; reason: string; selected: boolean }

// Only use real, bounded timestamps; never invent missing sentence endings.
export function validCaptions(captions: Caption[], duration: number): Caption[] {
  return captions.filter((c) => c.text.trim() && validateRange(c.start, c.end, duration) === null)
    .map((c) => ({ ...c, text: c.text.trim() })).sort((a, b) => a.start - b.start);
}

export function momentCandidates(captions: Caption[], duration: number): Caption[] {
  const sentences: Caption[] = [];
  let pending: Caption | undefined;
  for (const c of validCaptions(captions, duration)) {
    if (pending && c.start - pending.end > 3) pending = undefined;
    pending = pending ? { start: pending.start, end: c.end, text: `${pending.text} ${c.text}` } : { ...c };
    if (/[.!?]["'”’)]?$/.test(c.text)) { sentences.push(pending); pending = undefined; }
  }
  const candidates: Caption[] = [];
  let group: Caption | undefined;
  for (const sentence of sentences) {
    if (group && (sentence.end - group.start > 60 || sentence.start - group.end > 3)) {
      candidates.push(group); group = undefined;
    }
    group = group ? { start: group.start, end: sentence.end, text: `${group.text} ${sentence.text}` } : { ...sentence };
    if (group.end - group.start >= 20) { candidates.push(group); group = undefined; }
  }
  if (group) candidates.push(group);
  return candidates;
}

export function scoredMoment(candidate: Caption, label: string, confidence: number, index: number): Moment {
  return { ...candidate, id: `moment-${index}`, score: Math.round(Math.max(0, Math.min(1, confidence)) * 100),
    reason: `The local language model matched this passage to “${label}”. Sentence boundaries are preserved; review the surrounding context.`, selected: true };
}

function timestamp(sec: number, separator: string): string {
  const ms = Math.round(Math.max(0, sec) * 1000);
  return `${String(Math.floor(ms / 3600000)).padStart(2, "0")}:${String(Math.floor(ms / 60000) % 60).padStart(2, "0")}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}${separator}${String(ms % 1000).padStart(3, "0")}`;
}

export function relativeCaptions(captions: Caption[], start: number, end: number): Caption[] {
  return captions.filter((c) => c.end > start && c.start < end && c.text.trim())
    .map((c) => ({ start: Math.max(c.start, start) - start, end: Math.min(c.end, end) - start, text: c.text.replace(/\r?\n/g, " ").trim() }));
}

export function subtitleText(captions: Caption[], format: "srt" | "vtt" = "srt"): string {
  return (format === "vtt" ? "WEBVTT\n\n" : "") + captions.map((c, i) => `${i + 1}\n${timestamp(c.start, format === "srt" ? "," : ".")} --> ${timestamp(c.end, format === "srt" ? "," : ".")}\n${c.text.replace(/-->/g, "→").replace(/\r?\n/g, " ")}\n`).join("\n");
}

export function parseSrt(text: string, duration: number): Caption[] {
  const cues: Caption[] = [];
  for (const block of text.replace(/\r/g, "").trim().split(/\n\s*\n/)) {
    const lines = block.split("\n");
    const timeIndex = lines.findIndex((line) => line.includes("-->"));
    const match = lines[timeIndex]?.match(/(\d{2,}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2,}):(\d{2}):(\d{2})[,.](\d{3})/);
    if (!match) continue;
    const seconds = (offset: number) => Number(match[offset]) * 3600 + Number(match[offset + 1]) * 60 + Number(match[offset + 2]) + Number(match[offset + 3]) / 1000;
    cues.push({ start: seconds(1), end: seconds(5), text: lines.slice(timeIndex + 1).join(" ") });
  }
  return validCaptions(cues, duration);
}