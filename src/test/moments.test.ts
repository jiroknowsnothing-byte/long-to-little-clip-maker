import { describe, expect, it } from "vitest";
import { momentCandidates, parseSrt, relativeCaptions, scoredMoment, subtitleText } from "@/lib/moments";
import { permittedVideoUrl, fetchVideoUrl } from "@/lib/video-url";
import { vi } from "vitest";

describe("real transcript moments", () => {
  it("preserves complete sentences rather than cutting a 60-second sentence", () => {
    const result = momentCandidates([{ start: 0, end: 40, text: "Beginning of the explanation" }, { start: 40, end: 65, text: "and its conclusion." }], 100);
    expect(result).toEqual([{ start: 0, end: 65, text: "Beginning of the explanation and its conclusion." }]);
  });
  it("suggests multiple non-overlapping passages from a longer video", () => {
    const result = momentCandidates([{ start: 0, end: 25, text: "A useful explanation." }, { start: 25, end: 50, text: "A surprising story!" }, { start: 50, end: 75, text: "An emotional story." }], 90);
    expect(result.map((c) => [c.start, c.end])).toEqual([[0, 25], [25, 50], [50, 75]]);
  });
  it("does not invent a missing sentence ending or timestamps", () => {
    expect(momentCandidates([{ start: 0, end: 20, text: "Unfinished thought" }, { start: 30, end: 200, text: "Invalid." }], 60)).toEqual([]);
  });
  it("uses actual model confidence for a score out of 100", () => {
    expect(scoredMoment({ start: 5, end: 30, text: "A story." }, "an interesting engaging story", 0.873, 0).score).toBe(87);
    expect(scoredMoment({ start: 5, end: 30, text: "A story." }, "a story", 1.2, 0).score).toBe(100);
  });
  it("aligns edited subtitles to the exported clip's new zero point", () => {
    const captions = relativeCaptions([{ start: 4, end: 7, text: "Edited opening" }, { start: 8, end: 12, text: "Edited ending" }], 5, 10);
    expect(captions).toEqual([{ start: 0, end: 2, text: "Edited opening" }, { start: 3, end: 5, text: "Edited ending" }]);
    expect(parseSrt(subtitleText(captions), 5)).toEqual(captions);
  });
});

describe("permitted direct URLs", () => {
  it("allows public HTTPS direct video URLs", () => expect(permittedVideoUrl("https://example.com/movie.mp4").protocol).toBe("https:"));
  it("rejects credentials and non-HTTPS URLs", () => {
    expect(() => permittedVideoUrl("https://user:password@example.com/video.mp4")).toThrow();
    expect(() => permittedVideoUrl("http://example.com/video.mp4")).toThrow();
    expect(() => permittedVideoUrl("file:///video.mp4")).toThrow();
  });
  it("rejects website pages instead of pretending to process a video", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("page", { headers: { "content-type": "text/html" } })));
    try { await expect(fetchVideoUrl("https://example.com/watch", new AbortController().signal)).rejects.toThrow("direct video file"); }
    finally { vi.unstubAllGlobals(); }
  });
  it("offers upload when browser access is blocked", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    try { await expect(fetchVideoUrl("https://example.com/movie.mp4", new AbortController().signal)).rejects.toThrow("upload a video"); }
    finally { vi.unstubAllGlobals(); }
  });
});