const $ = (id) => document.getElementById(id);
const setup = location.search === "?setup";
document.body.classList.toggle("setup", setup);
async function show() {
  const { enabled, preview, description, holdMs } =
    await chrome.storage.local.get([
      "enabled",
      "preview",
      "description",
      "holdMs",
    ]);
  $("preview").checked = !!preview;
  $("description").checked = description !== false;
  $("tip").textContent =
    !preview && description === false
      ? "Overlay hidden. Gestures still work when enabled."
      : "Drag the overlay anywhere on Reels.";
  $("hold").value = String(holdMs || 1500);
  document.body.classList.toggle("active", !!enabled);
  $("state").textContent = enabled
    ? "Controls enabled"
    : setup
      ? "Allow camera access"
      : "Controls off";
  $("detail").textContent = enabled
    ? setup
      ? "Open Reels and hold up one finger to skip your first video."
      : "Tracking pauses outside Reels."
    : setup
      ? "Allow a brief camera check so DoomBuddy can recognize your hand gestures on Reels."
      : "Enable to control Instagram Reels with one hand.";
  $("enable").textContent = enabled
    ? "Disable controls"
    : setup
      ? "Allow camera & enable"
      : "Enable controls";
}
$("setup").onclick = () =>
  chrome.tabs.create({ url: chrome.runtime.getURL("panel.html?setup") });
$("enable").onclick = async () => {
  const { enabled } = await chrome.storage.local.get("enabled");
  if (enabled) {
    await chrome.storage.local.set({ enabled: false });
    return show();
  }
  if (
    !setup &&
    (await navigator.permissions.query({ name: "camera" })).state !== "granted"
  )
    return $("setup").click();
  try {
    if (setup) {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
      stream.getTracks().forEach((t) => t.stop());
    }
    await chrome.storage.local.set({ enabled: true });
    await show();
  } catch (e) {
    $("detail").textContent =
      e.name === "NotAllowedError"
        ? "Allow the camera for DoomBuddy in Chrome and in system privacy settings, then retry."
        : "Check your webcam and close other camera apps. Then retry.";
  }
};
chrome.storage.onChanged.addListener(show);
show();

$("preview").onchange = () =>
  chrome.storage.local.set({ preview: $("preview").checked });
$("hold").onchange = () =>
  chrome.storage.local.set({ holdMs: Number($("hold").value) });

$("description").onchange = () =>
  chrome.storage.local.set({ description: $("description").checked });
$("reset").onclick = () => chrome.storage.local.remove("position");
