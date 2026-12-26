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
  const commentButton = (v, panel) =>
    near(
      v,
      controls(
        /^(comment|comments|view comments|open comments|add a comment|टिप्पणी|टिप्पणियाँ)$/i,
      ).filter((b) => !panel?.contains(b) && !b.closest("form,nav,header")),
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
  // Ignore controls inside comments. Some layouts wrap the whole reel in a dialog.
  function belongsToFeed(el, v, panel) {
    if (panel?.contains(el) || el.closest("nav,header,form")) return false;
    const dialog = el.closest('[role="dialog"]');
    return !dialog || dialog.contains(v);
  }
  function blocked(v, panel) {
    return all('[role="dialog"]').some(
      (d) => visible(d) && !d.contains(v) && !(panel && d.contains(panel)),
    );
  }
  function navigate(v, dir, panel) {
    const next = dir === 1;
    const btn = near(
      v,
      controls(
        next
          ? /^(next|next reel|go to next reel|down|arrow down|अगला)$/i
          : /^(previous|previous reel|go to previous reel|up|arrow up|पिछला)$/i,
      ).filter(
        (b) =>
          belongsToFeed(b, v, panel) &&
          !b.matches(":disabled,[aria-disabled=true]"),
      ),
    );
    if (btn) {
      btn.click();
      return true;
    }
    const r = v.getBoundingClientRect();
    const delta = (e) => (e.getBoundingClientRect().top - r.top) * dir;
    const other = all("video")
      .filter(
        (e) =>
          e !== v &&
          belongsToFeed(e, v, panel) &&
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
  // Only toggle an unambiguous heart belonging to the same reel.
  let likeStart = null;
  function likeReel(v, panel) {
    if (
      !likeStart ||
      likeStart.video !== v ||
      likeStart.src !== v.currentSrc ||
      likeStart.path !== location.pathname
    )
      return "Reel changed · retry";
    const anchor = commentButton(v, panel) || (panel && v);
    if (!anchor) return "Like unavailable";
    const options = controls(
      /^(like|unlike|liked|like reel|unlike reel|पसंद करें|नापसंद करें)$/i,
    ).filter(
      (b) =>
        b.matches("button,[role=button]") &&
        belongsToFeed(b, v, panel) &&
        !b.closest("aside,[role=comment]"),
    );
    for (let root = anchor.parentElement; root; root = root.parentElement) {
      const hits = options.filter((b) => root.contains(b));
      if (!hits.length) continue;
      if (
        hits.length !== 1 ||
        all("video", root)
          .filter(visible)
          .some((el) => el !== v)
      )
        return "Ambiguous Like button";
      const b = hits[0];
      const names = [b, ...all("[aria-label],[title],svg title", b)]
        .flatMap((el) => [
          el.getAttribute("aria-label"),
          el.getAttribute("title"),
          el.matches("title") ? el.textContent : null,
        ])
        .filter(Boolean)
        .map((x) => x.trim());
      const liked =
        names.some((x) => /^(unlike|liked|unlike reel|नापसंद करें)$/i.test(x)) ||
        b.matches("[aria-pressed=true],[aria-checked=true]");
      const unliked = names.some((x) => /^(like|like reel|पसंद करें)$/i.test(x));
      if ((!liked && !unliked) || b.matches(":disabled,[aria-disabled=true]"))
        return "Heart unavailable";
      likeStart = null;
      b.click();
      return liked ? "♡ Unlike requested" : "♥ Like requested";
    }
    return "Like button unavailable";
  }
  function act(n, v) {
    const panel = comments(v);
    if ((n === "like" || n === 1 || n === 5) && blocked(v, panel))
      return "Close the other dialog first";
    if (n === "like") return likeReel(v, panel);
    if (n === 1 || n === 5) {
      return navigate(v, n === 1 ? 1 : -1, panel)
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
    preview = false,
    description = true,
    position = null,
    observer,
    drag;
  let host,
    bar,
    caption,
    expiry,
    lastAction = 0,
    lastOutcome = "",
    lastOn = false,
    enabled = false;
  function removeOverlay() {
    observer?.disconnect();
    observer = null;
    drag = null;
    host?.remove();
    host = null;
    screen = null;
    bar = null;
    caption = null;
  }
  function clear() {
    halt();
    removeOverlay();
    likeStart = null;
    lastAction = 0;
    lastOutcome = "";
    clearTimeout(expiry);
  }
  const clamp = (n) => Math.min(1, Math.max(0, n));
  function place() {
    if (!host) return;
    const dx = Math.max(0, innerWidth - host.offsetWidth - 16),
      dy = Math.max(0, innerHeight - host.offsetHeight - 16);
    const x = position ? clamp(position.x) * dx : Math.min(16, dx);
    const y = position ? clamp(position.y) * dy : Math.max(0, dy - 18);
    host.style.setProperty("left", Math.round(x + 8) + "px", "important");
    host.style.setProperty("top", Math.round(y + 8) + "px", "important");
  }
  window.addEventListener("resize", place);
  function mount() {
    host = document.createElement("div");
    host.style.cssText =
      "all:initial!important;display:block!important;position:fixed!important;z-index:2147483647!important;cursor:grab!important;touch-action:none!important;user-select:none!important;pointer-events:auto!important;";
    host.title = "Drag to move DoomBuddy";
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = `<style>
    [hidden]{display:none!important}
    section{background:linear-gradient(120deg,#28173bfa,#130f1cfb);color:white;border:1px solid #8854b9aa;border-radius:15px;font:600 13px system-ui;box-shadow:0 6px 28px #0004;width:min(248px,calc(100vw - 20px));padding:9px;box-sizing:border-box;pointer-events:none;overflow:hidden}
    section.solo{padding:3px}
    section.text{width:min(220px,calc(100vw - 20px))}
    img{width:100%;display:block;max-height:55vh;object-fit:contain;border-radius:11px}
    article{padding:3px 5px}
    img:not([hidden])+article{margin-top:7px}
    strong{display:flex;align-items:center;gap:5px;font:800 13px system-ui;color:white;letter-spacing:-.4px;margin-bottom:7px}
    span{color:#e5d4ff;font:600 12px system-ui}em{margin-left:auto;font:600 12px system-ui;color:#c9b4ff}
    i{display:block;background:#373445;height:4px;border-radius:5px;margin-top:9px}
    b{display:block;background:linear-gradient(90deg,#a228ff,#ceff39);height:100%;transform-origin:left;transition:transform 80ms linear}
    </style><section><img hidden draggable="false" alt="Mirrored preview"><article><strong><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="20" height="20">
<path fill="#a228ff" fill-rule="evenodd" d="M21 125V42Q12 23 32 3Q31 19 41 24H64Q78 24 88 28Q99 20 97 3Q118 23 106 44C129 82 105 125 65 125ZM44 46V103H64C102 103 102 46 64 46Z"/>
<path fill="#ceff39" d="M52 60Q52 55 57 58L80 72Q84 75 80 78L57 92Q52 95 52 90Z"/>
</svg>
DoomBuddy<em>⠿</em></strong><span></span><i><b></b></i></article></section>`;
    screen = root.querySelector("img");
    caption = root.querySelector("span");
    bar = root.querySelector("b");
    root.querySelector("article").hidden = !description;
    root.querySelector("section").className = !description
      ? "solo"
      : !preview
        ? "text"
        : "";
    host.onpointerdown = (e) => {
      if (e.button !== 0 || drag) return;
      e.preventDefault();
      e.stopPropagation();
      const box = host.getBoundingClientRect();
      drag = {
        id: e.pointerId,
        x: e.clientX - box.left,
        y: e.clientY - box.top,
      };
      host.setPointerCapture(e.pointerId);
      host.style.setProperty("cursor", "grabbing", "important");
    };
    host.onpointermove = (e) => {
      if (drag?.id !== e.pointerId) return;
      e.stopPropagation();
      position = {
        x: clamp(
          (e.clientX - drag.x - 8) /
            Math.max(1, innerWidth - host.offsetWidth - 16),
        ),
        y: clamp(
          (e.clientY - drag.y - 8) /
            Math.max(1, innerHeight - host.offsetHeight - 16),
        ),
      };
      place();
    };
    host.onpointerup =
      host.onpointercancel =
      host.onlostpointercapture =
        (e) => {
          if (drag?.id !== e.pointerId) return;
          e.stopPropagation();
          drag = null;
          host.style.setProperty("cursor", "grab", "important");
          if (position) chrome.storage.local.set({ position });
        };
    host.onclick = host.ondblclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
    };
    document.documentElement.append(host);
    observer = new ResizeObserver(place);
    observer.observe(host);
    place();
  }
  function badge(label, progress = 0) {
    clearTimeout(expiry);
    expiry = setTimeout(clear, 4000);
    if (!description && !preview) return;
    if (!host) mount();
    caption.textContent = label;
    bar.style.transform = "scaleX(" + progress + ")";
  }
  chrome.runtime.onMessage.addListener((m) => {
    if (m.type !== "feedback") return;
    const d = m.data,
      v = enabled && reel();
    if (!v || d.hide || !document.hasFocus()) return clear();
    if (d.count === "like" && d.progress === 0)
      likeStart = { video: v, src: v.currentSrc, path: location.pathname };
    if (d.count !== "like") likeStart = null;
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
        d.error ||
          d.status ||
          (d.count === "like"
            ? "👍 Toggle like"
            : d.count + " · " + labels[d.count]),
        d.progress || 0,
      );
    }
    if (screen && preview && d.image) {
      screen.src = d.image;
      screen.hidden = false;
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
  chrome.storage.local
    .get(["enabled", "preview", "description", "position"])
    .then((x) => {
      enabled = x.enabled;
      preview = !!x.preview;
      description = x.description !== false;
      position = x.position || null;
      sync();
    });
  chrome.storage.onChanged.addListener((c) => {
    if (c.preview || c.description) {
      if (c.preview) preview = !!c.preview.newValue;
      if (c.description) description = c.description.newValue !== false;
      removeOverlay();
    }
    if (c.position && !drag) {
      position = c.position.newValue || null;
      place();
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
