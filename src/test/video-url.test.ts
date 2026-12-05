import { afterEach, describe, expect, it, vi } from "vitest";
import { classifyVideoUrl, fetchVideoUrl, fetchYouTubeMetadata } from "@/lib/video-url";

afterEach(() => vi.unstubAllGlobals());

describe("YouTube URL importing", () => {
  it.each([
    "https://www.youtube.com/watch?v=jNQXAC9IVRw&list=ignored",
    "https://youtu.be/jNQXAC9IVRw?t=10",
    "youtube.com/shorts/jNQXAC9IVRw",
    "https://m.youtube.com/live/jNQXAC9IVRw",
    "https://www.youtube-nocookie.com/embed/jNQXAC9IVRw",
  ])("recognises a permitted YouTube video link: %s", (url) => {
    expect(classifyVideoUrl(url)).toEqual({ kind: "youtube", id: "jNQXAC9IVRw", url: "https://www.youtube.com/watch?v=jNQXAC9IVRw" });
  });
  it.each(["https://youtube.com/watch?v=bad", "https://youtube.com/playlist?list=abc", "https://youtube.com/@channel", "https://youtu.be/jNQXAC9IVRw/extra"])("rejects invalid video IDs and non-video YouTube links: %s", (url) => {
    expect(() => classifyVideoUrl(url)).toThrow("valid video ID");
  });
  it("does not mistake a lookalike host for YouTube", () => {
    expect(classifyVideoUrl("https://youtube.com.example.com/watch?v=jNQXAC9IVRw").kind).toBe("direct");
  });
  it("never downloads a YouTube video", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    await expect(fetchVideoUrl("https://youtu.be/jNQXAC9IVRw", new AbortController().signal)).rejects.toThrow("preview-only");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("uses only official oEmbed metadata, not provider HTML", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ title: "Me at the zoo", author_name: "jawed", thumbnail_url: "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg", html: "<script>unsafe</script>" })));
    vi.stubGlobal("fetch", fetch);
    const link = classifyVideoUrl("https://youtu.be/jNQXAC9IVRw");
    if (link.kind !== "youtube") throw new Error("Expected YouTube");
    expect(await fetchYouTubeMetadata(link, new AbortController().signal)).toEqual({ title: "Me at the zoo", author: "jawed", thumbnail: "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg" });
    expect(String(fetch.mock.calls[0]?.[0])).toBe("https://www.youtube.com/oembed?url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DjNQXAC9IVRw&format=json");
  });
});

describe("browser-accessible direct files", () => {
  it("returns real downloaded bytes using a credential-free CORS request", async () => {
    const response = new Response("real file bytes", { headers: { "content-type": "video/mp4" } });
    // jsdom File needs a jsdom Blob rather than Node's fetch Blob.
    vi.spyOn(response, "blob").mockResolvedValue(new Blob(["real file bytes"], { type: "video/mp4" }));
    const fetch = vi.fn().mockResolvedValue(response);
    vi.stubGlobal("fetch", fetch);
    const signal = new AbortController().signal;
    const file = await fetchVideoUrl("https://media.example.com/movie.mp4", signal);
    expect(file.name).toBe("movie.mp4"); expect(file.size).toBe(15); expect(file.type).toBe("video/mp4");
    const contents = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsText(file); });
    expect(contents).toBe("real file bytes");
    expect(fetch).toHaveBeenCalledExactlyOnceWith(new URL("https://media.example.com/movie.mp4"), { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", signal });
  });
  it("names the source when CORS blocks access", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(fetchVideoUrl("https://blocked.example.com/movie.mp4", new AbortController().signal)).rejects.toThrow("blocked.example.com");
  });
  it("does not read restricted HTTP responses", async () => {
    const response = new Response("Forbidden", { status: 403 }); const blob = vi.spyOn(response, "blob");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    await expect(fetchVideoUrl("https://media.example.com/movie.mp4", new AbortController().signal)).rejects.toThrow("media.example.com returned HTTP 403");
    expect(blob).not.toHaveBeenCalled();
  });
  it("checks content type before downloading website bytes", async () => {
    const response = new Response("website", { headers: { "content-type": "text/html" } }); const blob = vi.spyOn(response, "blob");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    await expect(fetchVideoUrl("https://media.example.com/watch", new AbortController().signal)).rejects.toThrow("direct video file");
    expect(blob).not.toHaveBeenCalled();
  });
  it("rejects streaming playlists and empty files", async () => {
    const fetch = vi.fn().mockResolvedValueOnce(new Response("#EXTM3U", { headers: { "content-type": "video/x-mpegurl" } })).mockResolvedValueOnce(new Response("", { headers: { "content-type": "video/mp4" } }));
    vi.stubGlobal("fetch", fetch);
    await expect(fetchVideoUrl("https://media.example.com/live.m3u8", new AbortController().signal)).rejects.toThrow("streaming playlists");
    await expect(fetchVideoUrl("https://media.example.com/empty.mp4", new AbortController().signal)).rejects.toThrow("empty file");
  });
});