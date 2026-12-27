# Story Comments for Telegram

See what people are saying without leaving a story. A small bubble cycles through popular comments. Tap it to read the conversation, like a reply or write your own.

[**Download the iOS project**](https://github.com/createthetitle/telegram-story-comments/archive/refs/heads/main.zip) · [Web demo](https://github.com/createthetitle/telegram-story-comments/raw/refs/heads/main/StoryComments.html) · [Watch the video](https://github.com/createthetitle/telegram-story-comments/releases/download/v1.0.0/StoryComments-2160.mp4) · [Download 4K](https://github.com/createthetitle/telegram-story-comments/releases/download/v1.0.0/StoryComments.mp4)

![A San Francisco story, a close-up of the rotating comment bubble and the open discussion](preview.jpg)

## Run on iOS

The [native SwiftUI app](StoryComments/) runs on iPhone with iOS 18 or later. It uses Apple’s Liquid Glass on iOS 26 and a system material on earlier versions. The app runs offline with the same San Francisco photo, avatars and sample discussion as the video. No packages, API keys or Telegram account are required.

### iPhone Simulator

1. Install Xcode 26 or newer on a Mac with an iOS Simulator runtime.
2. [Download the full project ZIP](https://github.com/createthetitle/telegram-story-comments/archive/refs/heads/main.zip) and unzip it, or run the commands below. Keep the **assets** folder alongside the Xcode project.
3. Open [StoryComments.xcodeproj](StoryComments.xcodeproj), choose the **StoryComments** scheme and an iPhone simulator. Press **⌘R**. Choose iOS 26 to see Liquid Glass.

```sh
git clone https://github.com/createthetitle/telegram-story-comments.git
cd telegram-story-comments
open StoryComments.xcodeproj
```

### Install on your iPhone

1. Add your Apple Account in **Xcode → Settings → Accounts**. Connect your iPhone to your Mac and trust the computer when prompted.
2. Select the **StoryComments** project, then **Targets → StoryComments → Signing & Capabilities**. Leave **Automatically manage signing** enabled, choose your **Team** and change the bundle identifier to a unique value such as `com.yourname.StoryComments`.
3. Select your iPhone as the run destination. If prompted, enable **Settings → Privacy & Security → Developer Mode** on the phone and confirm after restarting.
4. Press **⌘R** in Xcode to build, install and launch. See [Apple’s device setup guide](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices).

Tap the orange **Wander** avatar in Chats. Tap the rotating preview, tap the comment icon or swipe up. Like a comment, switch between Popular and Recent, or reply to Mia with “San Francisco!” Close the discussion to see your post in the rotation. Press and hold the photo to pause.

This installs a standalone prototype. Chats and sharing controls provide context. Comments and likes stay in memory during the session. The app never modifies Telegram or sends messages.

### Swift source and tests

| File | Role |
| --- | --- |
| [StoryCommentsApp.swift](StoryComments/StoryCommentsApp.swift) | App entry, avatars and system glass |
| [ChatsView.swift](StoryComments/ChatsView.swift) | Chat list, stories and opening transition |
| [StoryView.swift](StoryComments/StoryView.swift) | Story playback, swipe gestures and rotating comments |
| [CommentSheet.swift](StoryComments/CommentSheet.swift) | Discussion, native keyboard, likes and replies |
| [Discussion.swift](StoryComments/Discussion.swift) | Local state, sorting and preview selection |

[The iOS workflow](https://github.com/createthetitle/telegram-story-comments/actions/workflows/ios.yml) runs the [model tests](Tests/DiscussionTests.swift), builds the app and launches it in Simulator. Run the model tests separately on a Mac with Xcode using the following commands.

```sh
xcrun swiftc StoryComments/Discussion.swift Tests/DiscussionTests.swift -o /tmp/story-tests
/tmp/story-tests
```

## Web demo

Open [StoryComments.html](StoryComments.html) locally in a modern browser. The demo loops automatically. Select **Try it yourself** to open Wander’s story.

1. Tap the rotating comment, tap the speech bubble beside the heart or swipe up.
2. Browse popular or recent comments. Tap a heart to like one or choose **Reply** to mention someone.
3. Type a comment and press Enter or the blue arrow. Close the discussion to see your comment appear on the story.

The story pauses while the discussion is open. Tap **Replay demo** to return to the walkthrough.

This independent prototype runs offline. It keeps comments and likes in memory until you reload the page. Only the Wander story and its discussion are interactive. The surrounding chats and sharing controls provide context. Nothing is sent to Telegram.

## Build and test the web demo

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

## Web and video rendering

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
