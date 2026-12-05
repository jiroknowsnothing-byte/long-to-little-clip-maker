export function permittedVideoUrl(text: string): URL {
  let url: URL;
  const trimmed = text.trim();
  const input = /^(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)\//i.test(trimmed) ? `https://${trimmed}` : trimmed;
  try { url = new URL(input); } catch { throw new Error("Enter a full HTTPS URL, or upload the video file instead."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Only public HTTPS video URLs without login credentials are supported. Upload a permitted video file instead.");
  return url;
}

export type VideoLink = { kind: "youtube"; id: string; url: string } | { kind: "direct"; url: string };

export function classifyVideoUrl(text: string): VideoLink {
  const url = permittedVideoUrl(text);
  const host = url.hostname.toLowerCase();
  const youtube = ["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"];
  if (host !== "youtu.be" && host !== "www.youtu.be" && !youtube.includes(host)) return { kind: "direct", url: url.href };
  const segments = url.pathname.split("/").filter(Boolean);
  let id: string | null = null;
  if (host === "youtu.be" || host === "www.youtu.be") id = segments.length === 1 ? segments[0] ?? null : null;
  else if (url.pathname === "/watch") id = url.searchParams.get("v");
  else if (segments.length === 2 && ["shorts", "embed", "live"].includes(segments[0] ?? "")) id = segments[1] ?? null;
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) throw new Error("This YouTube link needs a valid video ID. Paste a watch, Shorts, live, embed or youtu.be video link, not a channel or playlist.");
  return { kind: "youtube", id, url: `https://www.youtube.com/watch?v=${id}` };
}

export type YouTubeMetadata = { title: string; author: string; thumbnail: string | null };

// Official public metadata only: never fetch watch-page HTML, media or caption endpoints.
export async function fetchYouTubeMetadata(link: Extract<VideoLink, { kind: "youtube" }>, signal: AbortSignal): Promise<YouTubeMetadata> {
  const endpoint = new URL("https://www.youtube.com/oembed");
  endpoint.searchParams.set("url", link.url); endpoint.searchParams.set("format", "json");
  const response = await fetch(endpoint, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", signal });
  if (!response.ok) throw new Error("YouTube metadata unavailable");
  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !("title" in data) || typeof data.title !== "string" || !data.title.trim()) throw new Error("YouTube metadata unavailable");
  let thumbnail: string | null = null;
  if ("thumbnail_url" in data && typeof data.thumbnail_url === "string") {
    try {
      const image = new URL(data.thumbnail_url);
      if (image.protocol === "https:" && !image.username && !image.password && (image.hostname === "i.ytimg.com" || image.hostname === "img.youtube.com")) thumbnail = image.href;
    } catch { /* Metadata images are optional. */ }
  }
  return { title: data.title, author: "author_name" in data && typeof data.author_name === "string" ? data.author_name : "", thumbnail };
}

export async function fetchVideoUrl(text: string, signal: AbortSignal): Promise<File> {
  const link = classifyVideoUrl(text);
  if (link.kind === "youtube") throw new Error("YouTube links are preview-only. Upload a video file you have permission to use for clipping.");
  const url = new URL(link.url);
  let response: Response;
  try { response = await fetch(url, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", signal }); }
  catch (e) {
    if (signal.aborted) throw new Error("Video download cancelled or timed out. You can upload the video instead.");
    throw new Error(`${url.hostname} could not be accessed by your browser. The host may block cross-site access (CORS), or the source may be unavailable. ClipForge cannot bypass that; upload a video you have permission to use.`);
  }
  if (!response.ok) throw new Error(`${url.hostname} returned HTTP ${response.status}. Private, expired, or restricted links cannot be processed. Upload a permitted video file instead.`);
  const type = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
  if (!type.startsWith("video/") || /mpegurl/i.test(type)) {
    await response.body?.cancel();
    throw new Error(`${url.hostname} did not return a direct video file. Website pages, DRM and streaming playlists cannot be clipped. Upload a permitted video instead.`);
  }
  // A successful CORS GET and video content type establish browser access before
  // consuming the bytes. No HEAD probe (often unsupported), proxy or processing yet.
  let blob: Blob;
  try { blob = await response.blob(); }
  catch { throw new Error(signal.aborted ? "Video download cancelled or timed out. You can upload the video instead." : `The download from ${url.hostname} stopped before it finished. Try again or upload the video instead.`); }
  if (!blob.size) throw new Error("The video host returned an empty file. Upload the video instead.");
  let name = url.pathname.split("/").pop() || "url-video.mp4";
  try { name = decodeURIComponent(name); } catch { /* Keep a malformed encoded filename usable. */ }
  return new File([blob], name, { type });
}