import { env, pipeline } from "@huggingface/transformers";
import { momentCandidates, scoredMoment, validCaptions, type Caption } from "./moments";

// Single-thread WASM needs no cross-origin isolation headers on static hosting.
env.allowLocalModels = false;
if (env.backends.onnx.wasm) {
  env.backends.onnx.wasm.numThreads = 1;
  env.backends.onnx.wasm.proxy = false;
}

const labels = ["a funny or humorous moment", "a surprising revelation", "a useful informative explanation", "an emotional personal story", "an interesting engaging story", "a mundane passage with little standalone interest"];
let busy = false;
type Job = { audio?: Float32Array; captions: Caption[]; duration: number; rank: boolean };

self.onmessage = async (event: MessageEvent<Job>) => {
  if (busy) return;
  busy = true;
  const status = (message: string) => self.postMessage({ type: "status", message });
  try {
    let captions = event.data.captions;
    if (event.data.audio) {
      status("Downloading / loading Whisper tiny English…");
      const transcriber = await pipeline("automatic-speech-recognition", "Xenova/whisper-tiny.en", { device: "wasm", dtype: "q8", progress_callback: (p) => { if (p.status === "progress") status(`Whisper download: ${Math.round(p.progress)}% (${p.file})`); } });
      status("Transcribing speech on this device…");
      const result = await transcriber(event.data.audio, { return_timestamps: true, chunk_length_s: 30, stride_length_s: 5 });
      const output = Array.isArray(result) ? result[0] : result;
      captions = validCaptions((output?.chunks ?? []).flatMap((c) => {
        const [start, end] = c.timestamp;
        return start === null || end === null ? [] : [{ start, end, text: c.text }];
      }), event.data.duration);
      await transcriber.dispose();
      if (!captions.length) throw new Error("No timestamped speech was recognised. Try a clearer English recording or import an SRT transcript.");
    }
    self.postMessage({ type: "transcript", captions });
    if (event.data.rank) {
      const candidates = momentCandidates(captions, event.data.duration);
      if (!candidates.length) throw new Error("No complete sentences with usable timestamps were found. Edit the transcript or import an SRT with sentence endings, then retry.");
      status("Downloading / loading the local moment-ranking model…");
      const classifier = await pipeline("zero-shot-classification", "Xenova/mobilebert-uncased-mnli", { device: "wasm", dtype: "q8", progress_callback: (p) => { if (p.status === "progress") status(`Ranking model download: ${Math.round(p.progress)}% (${p.file})`); } });
      const moments = [];
      for (const [index, candidate] of candidates.entries()) {
        status(`Analysing complete passage ${index + 1} of ${candidates.length}…`);
        const result = await classifier(candidate.text, labels, { multi_label: true, hypothesis_template: "This passage contains {}." });
        const output = Array.isArray(result) ? result[0] : result;
        if (!output) continue;
        const labelIndex = output.labels.findIndex((label) => label !== labels[5]);
        const label = output.labels[labelIndex];
        const score = output.scores[labelIndex];
        if (label && score !== undefined) moments.push(scoredMoment(candidate, label, score, index));
      }
      await classifier.dispose();
      self.postMessage({ type: "moments", moments: moments.sort((a, b) => b.score - a.score) });
    }
    self.postMessage({ type: "done" });
  } catch (e) { self.postMessage({ type: "error", message: e instanceof Error ? e.message : String(e) }); }
  finally { busy = false; }
};