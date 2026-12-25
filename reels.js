(() => {
  "use strict";
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  const visible = (e) => {
    if (!e || !e.isConnected) return false;
    const r = e.getBoundingClientRect();
    return (
      r.width > 0 &&
      r.height > 0 &&
      r.top < innerHeight &&
      r.left < innerWidth &&
      r.right > 0 &&
      r.bottom > 0 &&
      getComputedStyle(e).visibility !== "hidden"
    );
  };
  function area(v) {
    const r = v.getBoundingClientRect();
    return (
      Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) *
      Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left))
    );
  }
  function reel() {
    if (document.hidden || !/^\/reels?\//.test(location.pathname)) return;
    return all("video")
      .filter(visible)
      .sort((a, b) => area(b) - area(a))[0];
  }
  const clickable = (e) => e.closest("button,[role=button],a") || e;
  function controls(re, root = document) {
    return [
      ...new Set(
        all("[aria-label],[title],svg title", root)
          .filter((e) =>
            re.test(
              (
                e.getAttribute("aria-label") ||
                e.getAttribute("title") ||
                e.textContent ||
                ""
              ).trim(),
            ),
          )
          .map((e) => clickable(e.closest("svg") || e)),
      ),
    ].filter(visible);
  }
  function near(v, options) {
    const y = v.getBoundingClientRect().top + v.clientHeight / 2;
    const rank = (e) => Math.abs(e.getBoundingClientRect().top - y);
    for (
      let n = v.parentElement;
      n && n !== document.body;
      n = n.parentElement
    ) {
      const hits = options.filter((e) => n.contains(e));
      if (hits.length) return hits.sort((a, b) => rank(a) - rank(b))[0];
    }
    return options.sort((a, b) => rank(a) - rank(b))[0];
  }
  const commentButton = (v) =>
    near(
      v,
      controls(
        /^(comment|comments|view comments|open comments|add a comment|टिप्पणी|टिप्पणियाँ)$/i,
      ),
    );
  function comments(v) {
    const anchors = all(
      "textarea,[contenteditable=true],[role=textbox]",
    ).filter(
      (e) =>
        visible(e) &&
        /comment|टिप्पण/i.test(
          [
            e.placeholder,
            e.ariaLabel,
            e.dataset.placeholder,
            e.getAttribute("aria-placeholder"),
          ].join(" "),
        ),
    );
    const titles = all("h1,h2,h3,[role=heading],span,div[dir=auto]").filter(
      (e) =>
        e.childElementCount === 0 &&
        /^(comments|टिप्पणियाँ)$/i.test(e.textContent.trim()) &&
        visible(e),
    );
    for (const node of [...titles, ...anchors]) {
      let best = null;
      for (
        let n = node.parentElement;
        n && n !== document.body && !n.contains(v);
        n = n.parentElement
      ) {
        const r = n.getBoundingClientRect();
        if (r.height >= 150 && r.width > 170) best = n;
        if (
          best &&
          (n.matches("aside,[role=dialog]") ||
            controls(/^(close|close comments|बंद करें)$/i, n).length)
        )
          break;
      }
      if (best) return best;
    }
    const btn = commentButton(v);
    if (btn?.getAttribute("aria-expanded") === "true") {
      const box = document.getElementById(btn.getAttribute("aria-controls"));
      if (visible(box)) return box;
    }
  }
  function scrollTarget(panel) {
    return [panel, ...all("div,ul,section,article", panel)]
      .filter(
        (n) =>
          visible(n) &&
          n.clientHeight >= 80 &&
          n.scrollHeight > n.clientHeight + 3 &&
          /(auto|scroll)/.test(getComputedStyle(n).overflowY) &&
          !n.querySelector("video"),
      )
      .sort((a, b) => b.clientHeight - a.clientHeight)[0];
  }
  function navigate(v, dir) {
    const next = dir === 1;
    const btn = near(
      v,
      controls(
        next
          ? /^(next|next reel|go to next reel|down|arrow down|अगला)$/i
          : /^(previous|previous reel|go to previous reel|up|arrow up|पिछला)$/i,
      ),
    );
    if (btn && !btn.closest("nav,header,[role=dialog]")) {
      btn.click();
      return true;
    }
    const r = v.getBoundingClientRect();
    const delta = (e) => (e.getBoundingClientRect().top - r.top) * dir;
    const other = all("video")
      .filter(
        (e) =>
          e !== v &&
          e.clientHeight > 100 &&
          delta(e) > r.height * 0.5 &&
          Math.abs(e.getBoundingClientRect().left - r.left) < r.width * 0.6,
      )
      .sort((a, b) => delta(a) - delta(b))[0];
    if (other) {
      other.scrollIntoView({ block: "center", behavior: "smooth" });
      return true;
    }
    for (let n = v.parentElement; n; n = n.parentElement) {
      if (
        n.clientHeight >= r.height * 0.65 &&
        n.scrollHeight > n.clientHeight + 5 &&
        (/auto|scroll/.test(getComputedStyle(n).overflowY) ||
          n === document.scrollingElement)
      ) {
        if (
          next
            ? n.scrollTop + n.clientHeight >= n.scrollHeight - 2
            : n.scrollTop < 2
        )
          continue;
        n.scrollBy({ top: dir * n.clientHeight, behavior: "smooth" });
        return true;
      }
    }
    return false;
  }
  const labels = [
    "",
    "Next reel",
    "Open comments",
    "Scroll comments",
    "Close comments",
    "Previous reel",
  ];
  let target,
    until = 0,
    frameId,
    lastTick = 0,
    remainder = 0;
  function halt() {
    target = null;
    cancelAnimationFrame(frameId);
    lastTick = 0;
    remainder = 0;
  }
  function tick(t) {
    if (
      !target ||
      !visible(target) ||
      document.hidden ||
      performance.now() > until ||
      !/^\/reels?\//.test(location.pathname)
    )
      return halt();
    if (lastTick) {
      remainder += Math.min(50, t - lastTick) * 0.064;
      const step = Math.floor(remainder);
      remainder -= step;
      if (step) target.scrollTop += step;
    }
    lastTick = t;
    frameId = requestAnimationFrame(tick);
  }
  function act(n, v) {
    const panel = comments(v);
    if (n === 1 || n === 5) {
      if (panel) return "Close comments first";
      return navigate(v, n === 1 ? 1 : -1)
        ? labels[n]
        : "No navigation control";
    }
    if (n === 2) {
      if (panel) return "Comments already open";
      const b = commentButton(v);
      if (!b) return "Comment button unavailable";
      b.click();
      return "Open comments";
    }
    if (!panel) return "Open comments first";
    if (n === 4) {
      const close =
        controls(/^(close|close comments|बंद करें)$/i, panel)[0] ||
        commentButton(v);
      if (!close) return "Close button unavailable";
      close.click();
      return "Close comments";
    }
    target = scrollTarget(panel);
    if (!target) return "No scrollable comments";
    until = performance.now() + 380;
    frameId = requestAnimationFrame(tick);
    return "Scrolling comments";
  }
  let screen,
    preview = false;
  let host,
    bar,
    caption,
    expiry,
    lastAction = 0,
    lastOutcome = "",
    lastOn = false,
    enabled = false;
  function clear() {
    halt();
    host?.remove();
    host = null;
    screen = null;
    lastAction = 0;
    lastOutcome = "";
    clearTimeout(expiry);
  }
  function badge(label, progress = 0) {
    if (!host) {
      host = document.createElement("div");
      host.style.cssText =
        "position:fixed!important;z-index:2147483647!important;bottom:26px!important;left:24px!important;pointer-events:none!important;";
      const root = host.attachShadow({ mode: "closed" });
      root.innerHTML = `<style>div{padding:12px 16px;background:#12111af5;color:white;border:1px solid #ffffff20;border-radius:15px;font:600 13px system-ui;box-shadow:0 6px 28px #0003;min-width:162px;max-width:236px}strong{display:block;font:700 10px system-ui;color:#c1ff85;letter-spacing:1.4px;margin-bottom:4px}i{display:block;background:#373445;height:3px;border-radius:5px;margin-top:9px}b{display:block;background:#bcff78;height:100%;transform-origin:left;transition:transform 80ms linear}</style><div><strong>● REELPILOT</strong><img hidden alt="Mirrored camera preview" style="width:228px;max-width:42vw;border-radius:10px;margin:4px 0 6px;vertical-align:middle"><br hidden><span></span><i><b></b></i></div>`;
      screen = root.querySelector("img");
      screen.nextElementSibling.hidden = true;
      caption = root.querySelector("span");
      bar = root.querySelector("b");
      document.documentElement.append(host);
    }
    caption.textContent = label;
    bar.style.transform = "scaleX(" + progress + ")";
    clearTimeout(expiry);
    expiry = setTimeout(clear, 4000);
  }
  chrome.runtime.onMessage.addListener((m) => {
    if (m.type !== "feedback") return;
    const d = m.data,
      v = enabled && reel();
    if (!v || d.hide || !document.hasFocus()) return clear();
    if (!d.scroll) halt();
    else until = performance.now() + 380;
    if (d.action) {
      lastAction = d.action;
      lastOutcome = act(d.action, v);
      badge(lastOutcome, 1);
    } else if (d.held) {
      const outcome = lastAction === d.count ? lastOutcome : "";
      const label =
        outcome && outcome !== labels[d.count]
          ? outcome
          : "Change fingers · Fist to repeat";
      badge(label, 1);
    } else if (d.scroll) {
      badge(
        target
          ? "Scrolling comments"
          : lastAction === 3
            ? lastOutcome
            : "Hold 3 again",
        1,
      );
    } else {
      badge(
        d.error || d.status || d.count + " · " + labels[d.count],
        d.progress || 0,
      );
    }
    if (screen && preview && d.image) {
      screen.src = d.image;
      screen.hidden = false;
      screen.nextElementSibling.hidden = false;
    }
    if (screen && d.error) {
      screen.hidden = true;
      screen.removeAttribute("src");
    }
  });
  function sync() {
    const on = Boolean(enabled && document.hasFocus() && reel());
    if (!on) clear();
    if ((on || lastOn) && chrome.runtime?.id)
      chrome.runtime.sendMessage({ type: "presence", on }).catch(clear);
    lastOn = on;
  }
  chrome.storage.local.get(["enabled", "preview"]).then((x) => {
    enabled = x.enabled;
    preview = !!x.preview;
    sync();
  });
  chrome.storage.onChanged.addListener((c) => {
    if (c.preview) {
      preview = !!c.preview.newValue;
      if (!preview && screen) {
        screen.hidden = true;
        screen.nextElementSibling.hidden = true;
        screen.removeAttribute("src");
      }
    }
    if (c.enabled) {
      enabled = c.enabled.newValue;
      sync();
    }
  });
  window.addEventListener("blur", sync);
  window.addEventListener("focus", sync);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pagehide", () => {
    clear();
    chrome.runtime.sendMessage({ type: "presence", on: false }).catch(() => {});
  });
  setInterval(sync, 750);
})();
