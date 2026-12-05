<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Session video, transcript, suggestions and clip state live in the React clip context; why: processing and data remain on the device without a persistence service.
- FFmpeg jobs share one serialized browser-worker queue, including audio extraction and cleanup; why: the WASM filesystem and input cannot be changed during another job.
- AI runs in a disposable browser worker with single-thread ONNX WASM; why: static hosts need neither server inference nor cross-origin isolation headers.
- Rank transcript passages with a real zero-shot classifier and preserve recognised sentence boundaries; why: scores must come from model inference, not fabricated analytics.
- Export edited captions as MP4 soft subtitle tracks, browser VTT previews and SRT downloads; why: FFmpeg's default core lacks fonts for reliable burned-in subtitles.
- Prerender every content route and deploy only client HTML/assets to static hosts; why: static hosting must not require the generated build-time server bundle.
- Isolate link importing in a browser-only panel; recognise YouTube IDs locally, request official oEmbed metadata opportunistically, and use an opt-in official embed without fetching media or captions; why: static hosting and platform permissions must remain intact.
