# Story Comments for Telegram

See what people are saying without leaving a story. A small bubble cycles through popular comments. Tap it to read the conversation, like a reply or write your own.

[**Download the interactive demo**](https://github.com/createthetitle/telegram-story-comments/raw/refs/heads/main/StoryComments.html) · [Watch the video](https://github.com/createthetitle/telegram-story-comments/releases/download/v1.0.0/StoryComments-2160.mp4) · [Download 4K](https://github.com/createthetitle/telegram-story-comments/releases/download/v1.0.0/StoryComments.mp4)

![A San Francisco story, a close-up of the rotating comment bubble and the open discussion](preview.jpg)

## Try it

Open [StoryComments.html](StoryComments.html) locally in a modern browser. The demo loops automatically. Select **Try it yourself** to open Wander’s story.

1. Tap the rotating comment, tap the speech bubble beside the heart or swipe up.
2. Browse popular or recent comments. Tap a heart to like one or choose **Reply** to mention someone.
3. Type a comment and press Enter or the blue arrow. Close the discussion to see your comment appear on the story.

The story pauses while the discussion is open. Tap **Replay demo** to return to the walkthrough.

This independent prototype runs offline. It keeps comments and likes in memory until you reload the page. Only the Wander story and its discussion are interactive. The surrounding chats and sharing controls provide context. Nothing is sent to Telegram.

## Build and test

The HTML file includes the assets and font. To edit or rebuild it, use Node.js 22 or later.

```sh
npm install
npx playwright install chromium
npm run build
npm test
```

The tests cover desktop and touch interactions, comment submission, story indicators, message status icons, keyboard spacing and the loop transition.

## Render the video

Run `npm run render` with FFmpeg and libx264 on your PATH. Set `CHROMIUM` to use an existing browser executable. Allow about 2 GB of temporary space. The script exports a silent, square 3840 × 3840 MP4 at 60 fps. The loop lasts 15.4 seconds.

## How it works

The same Canvas renderer draws the interactive prototype and the video. The comment bubble samples the underlying photo at two blur levels. A curved edge refracts the image, and a moving highlight follows the change in bubble width. The text is drawn last to keep it sharp.

| Source | Purpose |
| --- | --- |
| [story.js](src/story.js) | Story, avatar wheel and sample comments |
| [optics.js](src/optics.js) | Refraction and highlights |
| [sheet.js](src/sheet.js) | Discussion, reactions and composer |
| [live.js](src/live.js) | Gestures, scrolling and local state |
| [motion.js](src/motion.js) | Demo timing and camera moves |
| [player.js](src/player.js) | Playback and motion blur |
| [ui.js](src/ui.js) and [draw.js](src/draw.js) | Device, chat list and drawing helpers |
| [build.cjs](build.cjs), [test.cjs](test.cjs) and [render.cjs](render.cjs) | Packaging, browser tests and video export |

Inter is included under its [font license](assets/inter-license.txt). This is an independent design concept by [@createthetitle](https://github.com/createthetitle), unaffiliated with Telegram.
