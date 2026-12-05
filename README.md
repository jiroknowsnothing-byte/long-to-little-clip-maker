# Long To Little Clip Maker

## AI Best Moments and static hosting

ClipForge performs all media processing and AI inference on the user's device. No account, backend, API key or paid service is required. Existing manual trimming, multiple exports, 720×1280 center cropping, previews and downloads remain available independently of AI.

### New workflow
- Upload a video or open a public HTTPS direct video file from a host that allows CORS. A single credential-free GET checks browser access, HTTP status and video content type before consuming the file; only a completed download is passed to the editor. Website links, DRM, authentication, paywalls and streaming playlists cannot be processed. A playable URL alone is not enough: cross-origin permission to download its bytes is necessary. Failed access names the source and offers upload instead.
- YouTube watch, youtu.be, Shorts, live and embed links are recognised and validated by video ID (format validation does not establish availability). ClipForge tries YouTube's official public oEmbed endpoint for title and thumbnail; when CORS or video restrictions prevent metadata, the UI reports that without a proxy. An opt-in official privacy-enhanced YouTube embed provides playback when the owner permits it, with a link to YouTube as fallback. No YouTube media is downloaded or sent to FFmpeg. Upload a matching permitted file to clip/export.
- YouTube captions are not automatically fetched: the [official captions.download method](https://developers.google.com/youtube/v3/docs/captions/download) requires OAuth authorisation and permission to edit the video. A public player/transcript does not grant caption API access. No scraping, unofficial downloading service, paid API or backend is added. After uploading the matching video, import a permitted timestamped SRT in AI Best Moments; existing local ranking uses those cues without extracting audio. Preview-only transcript analysis without a local video is not added.
- Generate subtitles with Whisper tiny English (`Xenova/whisper-tiny.en`, quantized, local ONNX WASM). Alternatively import a timestamped SRT. Editing cues clears old suggestions so they can be analysed again.
- Find Best Moments uses `Xenova/mobilebert-uncased-mnli` zero-shot classification, also locally. It groups recognised complete sentences, ranks actual text against funny/surprising/informative/emotional/interesting labels, and displays the model's best category confidence as a score out of 100. This is **not a calibrated virality prediction**. Each explanation names the category, not an invented rationale. No visual analysis, speaker tracking or trained highlight-detection model is claimed. A sentence longer than 60 seconds is kept intact rather than cut; missing sentence endings are excluded. Review context and timing before export.
- Preview, select/deselect, edit start/end seconds and export selected suggestions through the existing FFmpeg queue. Changing timing does not re-score the original passage.
- Edited captions appear in previews, are embedded as an optional **soft subtitle track** in the MP4, and can be downloaded as SRT. These are **not burned in**; some social platforms discard soft tracks and require uploading the SRT separately. The default FFmpeg core does not bundle a font for reliable burn-in.

### Practical limitations
- First use downloads both free model files (tens of MB each) from Hugging Face, plus the ~30 MB FFmpeg core from jsDelivr. No media or transcript is sent to these hosts. Internet is needed for downloads; browser caches may evict model files.
- Current desktop Chromium/Firefox is recommended. Browser memory and CPU constrain long videos; transcription can be much slower than real time. Tiny English can mishear speech, silence or noisy audio. Import SRT when speech recognition is unsuitable. Visual-only moments cannot be identified by this transcript-based method.
- Cancellation stops the AI worker and ignores stale results; an audio extraction already running finishes in the FFmpeg queue. Closing the page loses all session data. Download clips before refreshing.
- Single-thread FFmpeg and ONNX use no SharedArrayBuffer and need no COOP/COEP server headers. FFmpeg's wrapper worker is bundled locally by Vite. Models/core are fetched as static files, not inference APIs.

### Deploy to GitHub Pages or a Static Space
Run `bun install --frozen-lockfile`, then `bun run build` in CI or locally. TanStack prerenders every existing content page; the server bundle is a **build-time artifact**, not a runtime requirement. Deploy **only `dist/client/`** (including each page's `index.html`, assets and `.nojekyll`), never `dist/server/`. The GitHub Pages workflow in this repository uploads that directory. Configure repository Settings → Pages → Source: GitHub Actions, and use a root user/organisation site (`username.github.io`) or custom domain.

**Repository-subpath sites (`username.github.io/repository/`) are not configured in this version.** They require coordinated asset base, router basepath and prerender-path changes; use a root site/custom domain instead. Hugging Face Static Spaces must serve these built files from the Space's root; nested navigation needs directory-index serving or an index fallback. No Docker Space is required. The regular Lovable preview still uses its development server, but deployed static files need no server-side application code.

Checks: `bunx vitest run --maxWorkers=2`. Lovable checks the build automatically. AI scores and actual transcription should be verified with a permitted speech recording on the target device; tests do not fabricate AI output.

Build a premium AI video clipping SaaS website called ClipForge.

I want this to look like a professional startup, not a basic template.

STYLE:

Dark theme

Almost-black background

Purple and electric blue accents

Modern glass-like cards

Clean typography

Smooth subtle animations

Responsive for desktop

Professional AI SaaS dashboard

BUILD THESE PAGES:

Landing page

ClipForge logo

Headline: "Turn Long Videos Into Viral Clips"

Subtitle explaining that AI finds the best moments in videos and turns them into shorts

Get Started button

Features section

Pricing section with a free plan

Footer

Dashboard

Sidebar navigation

Overview

Create Clips

My Clips

Settings

Usage statistics

Recent projects

Clip creation page

Upload video area

Drag and drop file upload

Video URL input

Generate Clips button

Clip length selector: 15, 30, 45 or 60 seconds

Aspect ratio selector

Subtitle toggle

Progress indicator

Results page

Video clip previews

Clip titles

Download buttons

Clip duration

Subtitle previews

Use a consistent brand identity named ClipForge.

Make the navigation, page layouts, upload interface, and buttons functional wherever possible.

For now, focus on building a polished front end. We will connect the actual AI video processing backend later.

Do not pretend videos have been processed when no real processing has happened.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://long-to-little-clip-maker.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/ddbfc54a-0e86-5a8f-9a91-6ee4cbb2bb5d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
