import type { Caption, Moment } from "./moments";

export type AIMessage = { type: "status"; message: string } | { type: "transcript"; captions: Caption[] } | { type: "moments"; moments: Moment[] } | { type: "done" } | { type: "error"; message: string };

export function startLocalAI(data: { audio?: Float32Array; captions: Caption[]; duration: number; rank: boolean }, onMessage: (message: AIMessage) => void): () => void {
  const worker = new Worker(new URL("./local-ai.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (event: MessageEvent<AIMessage>) => {
    onMessage(event.data);
    if (event.data.type === "done" || event.data.type === "error") worker.terminate();
  };
  worker.onerror = (event) => { onMessage({ type: "error", message: event.message || "Local AI could not start. Try a current desktop browser or import an SRT transcript." }); worker.terminate(); };
  worker.postMessage(data, data.audio ? [data.audio.buffer] : []);
  return () => worker.terminate();
}