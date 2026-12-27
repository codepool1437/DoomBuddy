# DoomBuddy privacy policy for Microsoft Edge

**Last updated 27 December 2026 · Extension v1.5.1**  
Maintained by [Jaydip Chavan](https://github.com/codepool1437).

DoomBuddy lets you control Instagram Reels with hand gestures. Camera processing happens on your device. DoomBuddy does not send camera images, hand landmarks or gesture history to the developer, an analytics service or a remote AI provider.

## When the camera runs

When you choose **Allow camera & enable**, DoomBuddy requests camera access, briefly opens the camera to check it, then stops the setup stream. It does not request your microphone.

With controls enabled, tracking starts when an Instagram Reel with a visible video is in the active, focused tab. Moving to another tab, leaving Reels or minimizing the window pauses tracking. The camera indicator may take a few seconds to turn off. Returning to Reels can restart tracking automatically, including after a browser restart if controls remain enabled and camera permission is available.

**To stop tracking, select Disable controls.** Hiding the overlay or closing the popup leaves controls enabled. You can also revoke camera access in your browser or operating system.

## What the extension uses

| Information | Purpose and handling |
| --- | --- |
| Camera frames and hand positions | A bundled MediaPipe model estimates hand landmarks. The extension checks finger count and hold time in memory. It does not create a video recording, identify people or save a gesture log. |
| Optional camera preview | When Camera is selected, the extension sends small annotated images through local extension messages to its overlay in the active Instagram tab. Anyone viewing your screen, including through a screen share, may see them. Turn off Camera to hide the preview. |
| Instagram tab and page information | The extension checks the active tab, window focus, URL, visible video, page text and controls to identify Reels, comments and available actions. It does not maintain a browsing history or archive page content. |
| Preferences | Enabled state, preview and description choices, hold time and overlay position are stored in the browser's local extension storage. They persist between sessions. DoomBuddy does not use browser sync for these settings. |

The camera stream and model run in an offscreen extension document. Instagram site access lets the extension detect navigation into Reels even if you start on another Instagram page. The model and WebAssembly runtime are bundled with the extension.

## What reaches Instagram

DoomBuddy operates visible controls in your signed-in browser. For example, holding your thumb alone can like or unlike a reel. Instagram receives and may retain these actions as part of its service. Gesture recognition can make mistakes. Check the heart before leaving a reel if the result matters.

DoomBuddy does not ask for your Instagram password or read your session cookies. It has no developer-operated backend, advertising trackers or analytics and does not sell user data. Instagram and GitHub handle activity on their own services under their respective policies.

## Changing or removing data

Change preferences in the popup. **Reset position** clears the saved overlay coordinates only. Removing the extension from Microsoft Edge clears its local extension storage. That does not reverse actions on Instagram or remove anything you posted on GitHub. Manage those separately on the relevant service.

## Questions and updates

For general privacy questions, [contact the maintainer through GitHub](https://github.com/codepool1437/DoomBuddy/issues/new). Issues are public. Leave out personal information, images and account details. For sensitive reports, follow [SECURITY.md](SECURITY.md).

Changes to how DoomBuddy handles data will be described here with a revised date and version.
