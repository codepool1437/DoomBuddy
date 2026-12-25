# ReelPilot • Hands-free Instagram Reels

## Install on desktop Chrome 116 or newer
1. Extract the whole ZIP. Keep the ReelPilot folder in a permanent location.
2. Open chrome://extensions, enable Developer mode, click Load unpacked and select the ReelPilot folder containing manifest.json.
3. Pin ReelPilot from the puzzle menu. Click the icon, choose Enable controls and then Allow camera & enable. Approve the camera permission in Chrome. Use a persistent permission if available. Close the setup tab.
4. Open https://www.instagram.com/reels/ while signed in. Refresh any Instagram tabs you already had open. The bottom-left badge should appear when a reel is visible. Keep this tab in the foreground.
5. To stop, disable controls from the icon. The enabled preference persists between browser sessions.

## Five controls
Hold one hand still for 1.5 seconds. The progress bar shows the recognized count. Keep your whole hand in view and start with the palm facing the camera in good light.

| Fingers | Suggested pose | Action |
|---|---|---|
|1|Index|Next reel|
|2|Index and middle in a V|Open comments|
|3|Index, middle, ring|Scroll comments down while held|
|4|All except thumb|Close comments|
|5|Open palm with thumb spread|Previous reel in the feed|

Tuck the thumb across the palm for counts 1–4. After a command make a fist or lower your hand for at least half a second until Ready or Show one hand appears. Changing directly from one count to another won't rearm it. Release three fingers to stop the scroll. Close the comments before switching reels. Previous depends on what the Instagram feed still has available.

## Privacy
During setup, a brief local camera check requests permission. In use, camera access is limited to enabled, active Instagram Reels pages (/reels/ or /reel/... with a visible video). A heartbeat stops capture if the active tab disappears. Switching tabs, minimizing or leaving Reels pauses tracking. Camera off can take a few seconds. No microphone, frame storage, external model download or uploads. MediaPipe processes frames inside the extension. Only status and gesture data are messaged to the page controller. No Instagram credentials, cookies or account API are needed. No liking, sending or posting functions.

Permissions: storage for the on/off toggle, offscreen for local capture and inference, Instagram host access to follow navigation and use visible controls. The controller loads on Instagram so in-page navigation from Home to Reels works. WebAssembly is allowed for the packaged model runtime.

## Troubleshooting
- No badge: refresh Reels after installing, check site access, close the popup and click the Reels page. Toggle controls off and back on. Use desktop Chrome, not mobile.
- Camera errors: check chrome://settings/content/camera and system permissions. Select your webcam, close competing camera applications, disable ReelPilot and run Camera setup again.
- Incorrect counts: use one hand, face the palm forward, separate the upright fingers, and keep your wrist visible. Avoid backlighting. Keep still until the bar fills.
- Instagram can change its markup. English UI is recommended. If the message says a control is unavailable, use the page manually. Comments must be enabled and long enough to scroll. The extension does not use Instagram's private APIs.
- Developers: after editing files, reload the extension and refresh the Instagram tab. With Node installed, run node tests/hold.mjs for the local gesture tests.

## Dependencies
Bundled @mediapipe/tasks-vision 0.10.22-rc.20250304 (Google LLC) with its WASM files. MediaPipe Hand Landmarker float16 model v1 from https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task . See vendor/LICENSE.txt for Apache 2.0. Independent project, unaffiliated with Instagram or Meta.
