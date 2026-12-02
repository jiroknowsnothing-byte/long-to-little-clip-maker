export function permittedVideoUrl(text: string): URL {
  let url: URL;
  try { url = new URL(text); } catch { throw new Error("Enter a full HTTPS URL, or upload the video file instead."); }
  if (url.protocol !== "https:" || url.username || url.password) throw new Error("Only public HTTPS video URLs without login credentials are supported. Upload a permitted video file instead.");
  return url;
}

export async function fetchVideoUrl(text: string, signal: AbortSignal): Promise<File> {
  const url = permittedVideoUrl(text);
  let response: Response;
  try { response = await fetch(url, { mode: "cors", credentials: "omit", referrerPolicy: "no-referrer", signal }); }
  catch (e) {
    if (signal.aborted) throw new Error("Video download cancelled or timed out. You can upload the video instead.");
    throw new Error("Your browser could not access this URL. The host may block cross-site access (CORS), or the connection failed. ClipForge cannot bypass that; upload a video you have permission to use.");
  }
  if (!response.ok) throw new Error(`The video host returned HTTP ${response.status}. Private, expired, or restricted links cannot be processed. Upload a permitted video file instead.`);
  const type = response.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
  if (!type.startsWith("video/")) throw new Error("This URL did not return a direct video file. Website pages, YouTube links, DRM and streaming playlists are not supported. Upload a permitted video instead.");
  const blob = await response.blob();
  if (!blob.size) throw new Error("The video host returned an empty file. Upload the video instead.");
  const name = decodeURIComponent(url.pathname.split("/").pop() || "url-video.mp4");
  return new File([blob], name, { type });
}