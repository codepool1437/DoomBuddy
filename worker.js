let description = true,
  preview = false,
  holdMs = 1500;
let owner,
  token,
  creating,
  fault,
  last = 0,
  revision = 0;
const isReels = (u) => /^https:\/\/(www\.)?instagram\.com\/reels?\//.test(u);
const url = chrome.runtime.getURL("camera.html");
const send = (m) => chrome.runtime.sendMessage(m).catch(() => {});
const toTab = (id, data) =>
  chrome.tabs.sendMessage(id, { type: "feedback", data }).catch(() => {});
function pause() {
  revision++;
  if (owner != null) {
    toTab(owner, { hide: true });
    owner = null;
    token = null;
    send({ type: "pause" });
  }
}
function lease() {
  if (owner != null && Date.now() - last < 2400)
    send({ type: "lease", token, preview, description, holdMs });
}
async function start(id) {
  if (owner !== id) {
    pause();
    owner = id;
    token = crypto.randomUUID();
    toTab(id, { status: "Starting camera…" });
  }
  last = Date.now();
  if (!creating)
    creating = (async () => {
      const contexts = await chrome.runtime.getContexts({
        contextTypes: ["OFFSCREEN_DOCUMENT"],
        documentUrls: [url],
      });
      if (!contexts.length)
        await chrome.offscreen.createDocument({
          url: "camera.html",
          reasons: ["USER_MEDIA"],
          justification:
            "Count fingers locally while the enabled Instagram Reels tab is active.",
        });
    })().finally(() => (creating = null));
  await creating;
  lease();
}
chrome.runtime.onMessage.addListener((m, s) => {
  if (m.type === "ready" && s.url === url) lease();
  if (
    m.type === "sample" &&
    s.url === url &&
    owner != null &&
    token === m.token
  ) {
    if (m.data.error) {
      fault = m.data.error;
      send({ type: "pause" });
    }
    if (!preview) delete m.data.image;
    toTab(owner, m.data);
  }
  if (m.type === "presence" && s.tab && s.frameId === 0) {
    const id = s.tab.id;
    if (!m.on) {
      if (id === owner) pause();
      return;
    }
    if (!s.tab.active) return;
    const current = revision;
    chrome.storage.local
      .get(["enabled", "preview", "description", "holdMs"])
      .then(
        async ({
          enabled,
          preview: show,
          description: showText,
          holdMs: delay,
        }) => {
          if (!enabled) return;
          const [win, tab] = await Promise.all([
            chrome.windows.get(s.tab.windowId),
            chrome.tabs.get(id),
          ]);
          if (
            current !== revision ||
            !win.focused ||
            !tab.active ||
            !isReels(tab.url || s.url)
          )
            return;
          if (fault) return toTab(id, { error: fault });
          preview = !!show;
          description = showText !== false;
          holdMs = delay || 1500;
          await start(id);
        },
      )
      .catch(() => toTab(id, { error: "Retry in DoomBuddy" }));
  }
});
chrome.storage.onChanged.addListener((c) => {
  if (c.preview || c.holdMs || c.description) {
    if (c.description) description = c.description.newValue !== false;
    if (c.preview) preview = !!c.preview.newValue;
    if (c.holdMs) holdMs = c.holdMs.newValue;
    lease();
  }
  if (c.enabled || c.retry) {
    fault = null;
    pause();
  }
});
chrome.tabs.onRemoved.addListener((id) => {
  if (id === owner) pause();
});
chrome.tabs.onActivated.addListener(({ tabId }) => {
  if (tabId !== owner) pause();
});
chrome.tabs.onUpdated.addListener((id, change) => {
  if (id === owner && change.url && !isReels(change.url)) pause();
});
chrome.windows.onFocusChanged.addListener(pause);
