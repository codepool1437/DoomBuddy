# DoomBuddy 1.5.1

*Your doomscrolling companion.*

Control Instagram Reels on desktop with six hand gestures. Version 1.5 introduces a new toolbar icon, popup, camera setup and draggable overlay. Gesture timing, permissions and saved preference keys are unchanged.

Updating from an earlier version? Close Instagram, replace the contents of your original unpacked DoomBuddy folder with the new contents (including all .mjs files), then click Reload at chrome://extensions and reopen Reels. If you install this as a separate folder, disable the old extension first.

## Camera and sensitivity
In the popup, Camera shows a mirrored preview with hand landmarks. Description shows the gesture, action feedback and hold progress. Select either, both or neither. New installations show Description only. Hiding both keeps tracking active while controls are enabled. Disable controls to stop camera use.

Drag anywhere on the overlay to move it. DoomBuddy remembers its relative position locally. Choose Reset position in the popup to restore the lower-left corner.

Choose a hold time from 0.6 to 2 seconds. Try 0.9 seconds for faster actions. A shorter hold increases accidental gestures. A hand can be anywhere in view, but landmarks still need enough detail. Use a well-lit open background.

## Install on desktop Chrome 116 or newer
1. Extract the whole ZIP into a folder named DoomBuddy. Keep the folder in a permanent location.
2. Open chrome://extensions, enable Developer mode, click Load unpacked and select the DoomBuddy folder containing manifest.json.
3. Pin DoomBuddy from the puzzle menu. Click the icon, choose Enable controls and then Allow camera & enable. Approve the camera permission in Chrome. Use a persistent permission if available. Close the setup tab.
4. Open https://www.instagram.com/reels/ while signed in. Refresh any Instagram tabs you already had open. The bottom-left badge should appear when a reel is visible. Keep this tab in the foreground.
5. To stop, disable controls from the icon. The enabled preference persists between browser sessions.

## Six controls
Hold one hand still for the selected time (default 1.5 seconds). The progress bar shows the recognized count. Keep your whole hand in view and start with the palm facing the camera in good light.

| Fingers | Suggested pose | Action |
|---|---|---|
|Thumb alone|Thumb extended, other four curled|Toggle Like / Unlike|
|1|Any one non-thumb finger|Next reel|
|2|Index and middle in a V|Open comments|
|3|Index, middle, ring|Scroll comments down while held|
|4|Any four fingers|Close comments|
|5|Open palm with thumb spread|Previous reel in the feed|

Two through five use the total number of extended fingers, including the thumb. Thumb alone toggles the current reel’s heart. You can toggle the reel heart or move to the next or previous reel while comments are open. Instagram controls whether comments stay open after navigation. DoomBuddy clicks once per hold when it identifies a single Like or Unlike control for the same reel. Check the heart on Instagram for confirmation. Switch straight from one count to another without lowering your hand. Each new count starts a fresh hold. For example, go from 1 to 2 to 3 to 4 to 5. To repeat the same command twice, make a fist for half a second and show the gesture again. An unchanged count only fires once. Release three fingers to stop the scroll. Previous depends on what the Instagram feed still has available.

## Privacy
During setup, a brief local camera check requests permission. In use, camera access is limited to enabled, active Instagram Reels pages (/reels/ or /reel/... with a visible video). A heartbeat stops capture if the active tab disappears. Switching tabs, minimizing or leaving Reels pauses tracking. Camera off can take a few seconds. No microphone, frame storage, external model download or uploads. MediaPipe processes frames inside the extension. When preview is off, only status and gesture data are sent to the page controller. If enabled, local annotated thumbnails are also relayed to the extension overlay inside the active tab. This overlay can be seen in screenshots and screen sharing. No Instagram credentials, cookies or account API are needed. The thumb-only gesture can like or unlike a reel on your signed-in account. There are no messaging or posting functions.

Permissions: storage for local preferences, offscreen for local capture and inference, Instagram host access to follow navigation and use visible controls. The controller loads on Instagram so in-page navigation from Home to Reels works. WebAssembly is allowed for the packaged model runtime.

## Troubleshooting
- No badge: enable Description or Camera under Overlay, refresh Reels after installing, check site access, close the popup and click the Reels page. Toggle controls off and back on. Use desktop Chrome, not mobile.
- Camera errors: check chrome://settings/content/camera and system permissions. Select your webcam, close competing camera applications, disable DoomBuddy and run Camera setup again.
- Incorrect counts: use one hand, face the palm forward, separate the upright fingers, and keep your wrist visible. Avoid backlighting. Keep still until the bar fills.
- Instagram can change its markup. English UI is recommended. If the message says a control is unavailable, use the page manually. Comments must be enabled and long enough to scroll. The extension does not use Instagram's private APIs.
- Developers: after editing files, reload the extension and refresh the Instagram tab. With Node installed, run node tests/hold.mjs for the local gesture tests.

## Dependencies
Bundled @mediapipe/tasks-vision 0.10.22-rc.20250304 (Google LLC) with its WASM files. MediaPipe Hand Landmarker float16 model v1 from https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task . See vendor/LICENSE.txt for Apache 2.0. Independent project, unaffiliated with Instagram or Meta.
