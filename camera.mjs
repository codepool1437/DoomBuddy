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
          minHandDetectionConfidence: 0.65,
          minHandPresenceConfidence: 0.65,
          minTrackingConfidence: 0.6,
        },
      );
    if (!expires) return;
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        frameRate: { ideal: 20 },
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
        sample = readHand(
          model.detectForVideo(v, t),
          v.videoWidth / v.videoHeight,
        );
      send(gate.update(sample, t));
    }
    step = setTimeout(loop, 65);
  } catch (e) {
    fail(e);
  }
}
chrome.runtime.onMessage.addListener((m) => {
  if (m.type === "pause") stop();
  if (m.type === "lease") {
    if (token !== m.token) {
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
