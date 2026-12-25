const $ = (id) => document.getElementById(id);
const setup = location.search === "?setup";
document.body.classList.toggle("setup", setup);
async function show() {
  const { enabled } = await chrome.storage.local.get("enabled");
  document.body.classList.toggle("active", !!enabled);
  $("state").textContent = enabled
    ? "Controls enabled"
    : setup
      ? "Allow camera access"
      : "Controls off";
  $("detail").textContent = enabled
    ? "Switch to Reels to start. Camera pauses when you leave."
    : setup
      ? "Chrome will ask for camera access. Only finger counts and gesture state leave the local tracker. No recording or uploads."
      : "Only runs in an active Instagram Reels tab.";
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
        ? "Allow the camera for ReelPilot in Chrome and in system privacy settings, then retry."
        : "Check your webcam and close other camera apps. Then retry.";
  }
};
chrome.storage.onChanged.addListener(show);
show();
