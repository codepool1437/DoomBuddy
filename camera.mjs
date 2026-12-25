import { thumbnail } from "./preview.mjs";
import { detect, resetSearch } from "./detect.mjs";
let description = true,
  preview = false,
  holdMs = 1500,
  lastPreview = -1000;
import { HandLandmarker, FilesetResolver } from "./vendor/vision_bundle.mjs";
import { Hold, readHand } from "./gestures.mjs";
const v = document.querySelector("video"),
  gate = new Hold();
let stream,
  model,
  token,
  expires = 0,
  busy = false,
  step,
  lastFrame = -1;
const send = (data) =>
  chrome.runtime
    .sendMessage({ type: "sample", token, data })
    .catch(() => stop());
function stop() {
  expires = 0;
  clearTimeout(step);
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  resetSearch();
  v.srcObject = null;
  gate.reset();
}
function fail(e) {
  console.error(e);
  stop();
  send({
    error:
      e.name === "NotAllowedError"
        ? "Allow camera in setup"
        : e.name === "NotReadableError"
          ? "Camera busy"
          : e.name === "NotFoundError"
            ? "Camera unavailable"
            : "Tracking failed",
  });
}
async function run() {
  if (busy || stream) return;
  busy = true;
  try {
    if (!model)
      model = await HandLandmarker.createFromOptions(
        await FilesetResolver.forVisionTasks(
          chrome.runtime.getURL("vendor/wasm"),
        ),
        {
          baseOptions: {
            modelAssetPath: chrome.runtime.getURL("vendor/hand.task"),
            delegate: "CPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
          minHandDetectionConfidence: 0.38,
          minHandPresenceConfidence: 0.38,
          minTrackingConfidence: 0.35,
        },
      );
    if (!expires) return;
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        width: { ideal: 960 },
        height: { ideal: 720 },
        frameRate: { ideal: 24 },
      },
    });
    if (!expires) return stop();
    v.srcObject = stream;
    lastFrame = -1;
    await v.play();
    if (stream) loop();
  } catch (e) {
    if (expires) fail(e);
  } finally {
    busy = false;
  }
}
function loop() {
  if (performance.now() > expires) return stop();
  try {
    if (stream?.getVideoTracks()[0]?.readyState !== "live")
      throw new Error("Camera disconnected");
    if (v.readyState >= 2 && lastFrame !== v.currentTime) {
      lastFrame = v.currentTime;
      const t = performance.now(),
        result = detect(model, v, t);
      const sample = readHand(result, v.videoWidth / v.videoHeight);
      const data = gate.update(sample, t, holdMs);
      if (preview && t - lastPreview >= 90) {
        data.image = thumbnail(v, result, sample, description);
        lastPreview = t;
      }
      send(data);
    }
    step = setTimeout(loop, 40);
  } catch (e) {
    fail(e);
  }
}
chrome.runtime.onMessage.addListener((m) => {
  if (m.type === "pause") stop();
  if (m.type === "lease") {
    preview = Boolean(m.preview);
    description = m.description !== false;
    const delay = [600, 900, 1200, 1500, 2000].includes(m.holdMs)
      ? m.holdMs
      : 1500;
    if (token !== m.token) resetSearch();
    if (token !== m.token || delay !== holdMs) {
      holdMs = delay;
      gate.reset();
      token = m.token;
    }
    expires = performance.now() + 3000;
    run();
  }
});
setInterval(() => {
  if (expires && performance.now() > expires) stop();
}, 400);
chrome.runtime.sendMessage({ type: "ready" }).catch(() => {});
