# Images and video

## Images
- Real `<img src>` in HTML; CSS backgrounds are not indexed as images.
- Alt text describes the picture for someone who cannot see it. Decorative images use `alt=""`. No stuffing.
- WebP or AVIF, right-sized with `srcset`/`sizes`, with `width` and `height` set. Rough targets: thumbnails under 50 KB, content under 100 KB, hero under 200 KB.
- Hero/LCP: eager with `fetchpriority="high"`. Below the fold: `loading="lazy"`.
- Judge the format by what the server sends, not the file extension; CDNs often convert.
- Descriptive file names, stable URLs, nearby relevant text. Original photos beat stock.
- Social preview: `og:image` 1200×630, absolute URL.

## Video on your site
- Google shows a video result only when the video is the **main content** of its page. "Video isn't on a watch page" is normal for a clip inside an article.
- `VideoObject`: name, thumbnailUrl, uploadDate, plus description, duration, contentUrl or embedUrl. Add `Clip` for key moments.
- Stable, crawlable thumbnail and file URLs. Player in the initial HTML.
- Publish a transcript.

## YouTube
- Title and thumbnail win the click; the opening keeps it. Say the topic aloud early.
- Correct captions, timestamps, and a first two lines of description that work alone.
- YouTube is a frequent source in AI answers. Engines read the text around the video, so transcript and chapters matter.
- Embed the video on the matching page and link both ways.

## Go deeper
Paths from the skill folder:
- `library/claude-seo/skills/seo-images/GUIDE.md`
- `library/kostja-seo/skills/seo/on-page/video-optimization/GUIDE.md`
- `library/kostja-seo/skills/seo/on-page/open-graph/GUIDE.md`
