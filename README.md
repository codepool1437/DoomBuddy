![DoomBuddy — Your doomscrolling companion. Two fingers open comments, three scroll and four close them.](docs/gestures.svg)

<p align="center">
  <a href="#install"><strong>Install</strong></a> ·
  <a href="#gestures">Gestures</a> ·
  <a href="#privacy">Privacy</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#contributing">Contributing</a>
</p>

Eating lunch and watching Instagram Reels? Leave the keyboard alone. **DoomBuddy** turns one hand into a remote for desktop Chrome. Hold up a finger to skip, show an open palm to go back or use your thumb to toggle the reel’s heart.

The extension runs its hand-tracking model locally. You need a webcam and a signed-in Instagram tab. There's no separate account, API key or build step.

## Install

1. [Download the source ZIP](https://github.com/codepool1437/DoomBuddy/archive/refs/heads/main.zip) and extract it somewhere permanent. The ZIP follows the latest code on `main`.
2. In desktop Chrome 116 or newer, open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and choose the extracted folder that directly contains [manifest.json](manifest.json).
4. Pin DoomBuddy. Click **Enable controls** and, if prompted, choose **Allow camera & enable**. Approve the browser's camera prompt.
5. Open [Instagram Reels](https://www.instagram.com/reels/) or refresh an existing tab. Close the extension popup and keep Reels in focus.

**First try** — Hold up just your index finger for 1.5 seconds. When the progress bar fills, the feed should advance by one reel.

## Gestures

| Show one hand | Action |
| --- | --- |
| Thumb only | Toggle Like or Unlike on the current reel |
| Any single finger except the thumb | Next reel |
| Any 2 fingers | Open comments |
| Any 3 fingers | Scroll comments down until you change the pose |
| Any 4 fingers | Close comments |
| All 5 fingers | Previous reel, if available |

**Switch directly.** Try 2 → 3 → 4 without lowering your hand. Each new pose starts a fresh timer. The thumb counts toward any combination of two or more fingers.

**Repeat deliberately.** To skip twice, hold one finger, make a fist for half a second, then hold one finger again. A sustained pose fires once, except for continuous comment scrolling.

**While comments are open**, you can still move between reels or toggle the reel's heart. DoomBuddy skips ambiguous Like controls. Instagram determines whether the comments panel stays open on the next reel.

## Make it yours

<img align="right" src="docs/popup.png" width="275" alt="DoomBuddy popup with controls enabled, the Description overlay selected and a 1.5 second hold time">

### Hold time

Choose 0.6, 0.9, 1.2, 1.5 or 2 seconds. Start with the default 1.5 seconds. Increase it if casual movements trigger commands.

### Overlay

- **Camera** shows a mirrored preview with hand landmarks.
- **Description** shows the recognized gesture and hold progress.
- **Both** give you visual feedback while learning.
- **Neither** hides the overlay while tracking continues.

Drag the overlay to move it. DoomBuddy remembers its position. **Reset position** returns it to the lower-left corner.

Click **Disable controls** to stop tracking. Closing the popup or hiding the preview leaves controls enabled.

<br clear="all">

## Privacy

Read the [full privacy policy](PRIVACY.md) for camera use, local storage and data removal. For a sensitive issue, follow the [private reporting instructions](SECURITY.md).

DoomBuddy requests a brief camera check during setup. When enabled, it tracks gestures on an active Instagram Reels page with a visible video. Switching tabs, minimizing the window or leaving Reels pauses capture. The camera indicator may take a few seconds to turn off.

DoomBuddy processes frames on your device. It does not request microphone access, record video or upload camera frames. If you enable the preview, annotated images appear in the active tab and can be visible during screen sharing.

| Access | Purpose |
| --- | --- |
| Instagram site access | Detect Reels navigation and interact with visible page controls |
| `offscreen` | Run the camera and bundled MediaPipe model independently of the popup |
| `storage` | Remember control settings and overlay position locally |

**Account actions are real.** A thumb-only gesture can like or unlike a reel from your signed-in account. Check the heart on Instagram to confirm the result.

## Architecture

| Component | Responsibility |
| --- | --- |
| [Popup](panel.js) | Requests camera permission and saves preferences |
| [Service worker](worker.js) | Coordinates the active tab and renews a short-lived camera session |
| [Camera](camera.mjs) and [detector](detect.mjs) | Run the bundled MediaPipe Hand Landmarker against webcam frames |
| [Gesture logic](gestures.mjs) | Converts landmarks into finger counts, distinguishes a lone thumb and times stable holds |
| [Reels controller](reels.js) | Finds the visible reel, applies actions and renders feedback from the [preview module](preview.mjs) |

## Troubleshooting

- **Nothing appears?** Check that controls and at least one overlay option are enabled. Refresh Instagram, close the popup and click the Reels tab.
- **Camera blocked?** Check `chrome://settings/content/camera` and system permissions. Close other camera apps and retry **Camera setup**.
- **Wrong finger count?** Keep one hand and your wrist visible, separate raised fingers and avoid backlighting.
- **Command unavailable?** Try the English Instagram interface. Page layouts vary, and comments need enough content to scroll.

To update an unpacked installation, replace the files in the same folder, click **Reload** in `chrome://extensions` and refresh Instagram.

## Contributing

See the [contribution guide](CONTRIBUTING.md) for the pull request process, testing checklist and contribution terms.

For security issues, see [SECURITY.md](SECURITY.md). For other feedback, [report a bug or suggest a feature](https://github.com/codepool1437/DoomBuddy/issues). Include your browser version, Instagram interface language, hold time and steps to reproduce. Keep faces, usernames and private comments out of screenshots.

For code changes, open an issue to discuss the idea first. Run the gesture tests from the repository root with Node.js installed.

```sh
node tests/hold.mjs
```

The [test suite](tests/hold.mjs) checks all 31 nonempty finger combinations, direct switching, hold timing and repeat suppression. For UI changes, also test with comments open and closed and confirm that leaving Reels pauses tracking.

## License

DoomBuddy is source-available for personal, noncommercial use under the [DoomBuddy Personal Use and Contribution License](LICENSE). You can inspect the code, modify it privately and contribute through GitHub. Share the official repository link. Separate permission is required to redistribute builds or publish a modified extension outside the permitted contribution workflow. Third-party components retain their own licenses.

## Credits

Built by [Jaydip Chavan](https://github.com/codepool1437). DoomBuddy is an independent project unaffiliated with Instagram or Meta.

The extension bundles Google's MediaPipe Tasks Vision 0.10.22-rc.20250304, WebAssembly runtime and [Hand Landmarker float16 model v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). See the [third-party license](vendor/LICENSE.txt).
