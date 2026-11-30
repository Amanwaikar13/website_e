(function () {
  "use strict";
  const S = window.STORY;
  const $ = (id) => document.getElementById(id);
  const app = $("app"), stage = $("stage"), progress = $("progress");
  const playBtn = $("playBtn"), musicBtn = $("musicBtn"), label = $("sectionLabel");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- tiny DOM helper (text is always set as text, never HTML) ---------- */
  function h(tag, attrs, kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style") for (const p in v) el.style.setProperty(p, v[p]);
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    (kids == null ? [] : [].concat(kids)).forEach((c) => {
      if (c == null || c === false) return;
      el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return el;
  }
  const sec = (n) => n.toFixed(2) + "s";
  const HEART_PATH = "M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 4.5 6.4 4.1c2.2-.2 4 1 5.6 3 1.6-2 3.4-3.2 5.6-3 3.7.4 5.5 4.3 4 7.7C19.5 16.4 12 21 12 21z";
  function heartSvg(cls) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (cls) svg.setAttribute("class", cls);
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", HEART_PATH);
    svg.appendChild(p);
    return svg;
  }

  /* ---------- images: preload / fallback ---------- */
  const preloaded = {};
  function preload(src) {
    if (!src || preloaded[src]) return;
    const img = new Image();
    img.decoding = "async";
    img.src = src;
    preloaded[src] = img;
  }
  function photoImg(src, cls, alt, lazy) {
    const img = h("img", { class: cls, src, alt: alt || "", decoding: "async", loading: lazy ? "lazy" : null, draggable: "false" });
    img.addEventListener("error", () => { const f = img.closest(".frame"); if (f) f.classList.add("missing"); }, { once: true });
    return img;
  }
  function fallback(src) {
    return h("div", { class: "fallback", "aria-hidden": "true" }, [heartSvg(), h("small", null, "add " + src)]);
  }

  /* ---------- scenes ---------- */
  function renderWelcome() {
    const w = S.welcome;
    let d = 3.6;
    return h("section", { class: "scene scene-welcome" }, [
      h("div", { class: "welcome" }, [
        h("div", { class: "welcome-heart reveal", style: { "--d": "0.2s" } }, heartSvg("beat")),
        h("h1", { class: "script glow-text welcome-title reveal", style: { "--d": "0.7s" } }, w.title),
        h("div", { class: "welcome-lines" }, w.lines.map((t) => {
          const el = h("p", { class: "welcome-line reveal", style: { "--d": sec(d) } }, t);
          d += 3.1; return el;
        })),
      ]),
    ]);
  }

  function renderPhoto(i) {
    const p = S.photos[i], n = S.photos.length;
    const fit = p.fit || "contain";
    const words = p.compliment.split(/\s+/);
    const stepD = Math.min(0.2, 2.4 / words.length);
    const frame = h("div", { class: "frame photo-frame fit-" + fit + (i % 2 ? " zoom-alt" : "") }, [
      fit === "contain" ? photoImg(p.src, "photo-bg", "") : null,
      photoImg(p.src, "photo-img", S.name + ", photo " + (i + 1) + " of " + n),
      fallback(p.src),
    ]);
    if (p.position) frame.style.setProperty("--pos", p.position);
    // Shape the frame to the photo's own proportions (portrait or landscape) so nothing is cropped.
    const setRatio = (im) => {
      if (!(im && im.naturalWidth && im.naturalHeight)) return;
      const ar = im.naturalWidth / im.naturalHeight;
      frame.style.setProperty("--ar", ar.toFixed(4));
      if (frame.parentNode) frame.parentNode.classList.toggle("tall", ar < 0.9);
      else tallPending = ar < 0.9;
    };
    let tallPending = false;
    const mainImg = frame.querySelector(".photo-img");
    setRatio(preloaded[p.src]);
    if (mainImg.complete) setRatio(mainImg); else mainImg.addEventListener("load", () => setRatio(mainImg), { once: true });
    return h("section", { class: "scene scene-photo" }, [
      h("figure", { class: "photo-card" + (tallPending ? " tall" : "") }, [
        frame,
        h("figcaption", { class: "compliment" }, [
          h("span", { class: "photo-count reveal", style: { "--d": "0.9s" } }, (i + 1) + " / " + n),
          h("p", { class: "compliment-text" }, words.map((wd, k) =>
            h("span", { class: "word", style: { "--d": sec(1.5 + k * stepD) } }, wd))),
        ]),
      ]),
    ]);
  }

  // message timing (shared with step duration)
  const LINE_GAP = 2.2, HOLD = 2.6, STANZA_PAD = 0.6, FADE = 1.0;
  function messagePlan() {
    let t = 0.8;
    return S.message.map((lines, si) => {
      const start = t;
      const len = STANZA_PAD + lines.length * LINE_GAP + HOLD;
      t += len + (si < S.message.length - 1 ? FADE : 0);
      return { lines, start, outAt: start + len, last: si === S.message.length - 1 };
    });
  }
  function messageDuration() { const plan = messagePlan(); return plan[plan.length - 1].outAt + 1.4; }

  function renderMessage() {
    const plan = messagePlan();
    return h("section", { class: "scene scene-message" }, [
      h("div", { class: "letter" }, plan.map((st) =>
        h("div", { class: "stanza" + (st.last ? " last" : ""), style: { "--out": sec(st.outAt) } },
          st.lines.map((t, k) => h("p", {
            class: "line" + (k === 0 && st === plan[0] ? " script line-first" : "") + (st.last && k === st.lines.length - 1 ? " line-final glow-text" : ""),
            style: { "--d": sec(st.start + STANZA_PAD * 0.5 + k * LINE_GAP) },
          }, t))))),
    ]);
  }

  function renderGallery() {
    const items = S.photos.slice(0, 9), n = items.length;
    const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
    const grid = h("div", { class: "gallery", style: { "--cols": cols, "--n": n, "--ratio": (cols / (rows * 1.25)).toFixed(3) } },
      items.map((p, i) => h("div", { class: "memory", style: { "--d": sec(1.4 + i * 0.35), "--r": ((i % 2 ? 1 : -1) * (1.2 + (i % 3) * 0.7)) + "deg" } },
        h("div", { class: "frame memory-frame" }, [photoImg(p.src, "memory-img", "Memory " + (i + 1), true), fallback(p.src)]))));
    return h("section", { class: "scene scene-gallery" }, [
      h("h2", { class: "script glow-text section-title reveal", style: { "--d": "0.3s" } }, S.galleryTitle),
      grid,
      h("p", { class: "caption reveal", style: { "--d": sec(1.8 + n * 0.35 + 0.6) } }, S.galleryCaption),
    ]);
  }

  // little hearts that fly out from a point (used on the Deal page)
  function heartBurst(layer, strong) {
    const k = strong ? 12 : 5;
    for (let i = 0; i < k; i++) {
      const a = (Math.PI * 2 * i) / k + Math.random() * 0.5;
      const dist = (strong ? 110 : 70) + Math.random() * 60;
      const el = h("span", { class: "mini-heart", style: {
        "--dx": (Math.cos(a) * dist).toFixed(0) + "px", "--dy": (Math.sin(a) * dist - 30).toFixed(0) + "px",
        "--s": (0.6 + Math.random() * 0.8).toFixed(2),
      } }, heartSvg());
      layer.appendChild(el);
      setTimeout(() => el.remove(), 1500);
    }
  }

  // a love request, revealed line by line (one call per page in S.request)
  const REQ_GAP = 2.4;
  function renderRequest(pg) {
    const R = S.request[pg];
    let d = 0.6;
    const kids = [];
    if (R.heading) { kids.push(h("p", { class: "req-line reveal script req-first glow-text", style: { "--d": sec(d) } }, R.heading)); d += 1.8; }
    R.lines.forEach((t) => { kids.push(h("p", { class: "req-line reveal", style: { "--d": sec(d) } }, t)); d += REQ_GAP; });
    if (R.signature) kids.push(h("p", { class: "req-sign script glow-text reveal", style: { "--d": sec(d + 0.2) } }, R.signature));
    return h("section", { class: "scene scene-request" }, [h("div", { class: "req-card" }, kids)]);
  }
  function requestDuration(pg) {
    const R = S.request[pg];
    return 0.6 + (R.heading ? 1.8 : 0) + R.lines.length * REQ_GAP + (R.signature ? 4.5 : 3.5);
  }

  // final page: "you show me, I show you — Deal? 🤝"
  function renderDeal() {
    const D = S.deal;
    const burstLayer = h("div", { class: "burst-layer", "aria-hidden": "true" });
    const answer = h("p", { class: "deal-answer", "aria-live": "polite" }, "");
    const btn = h("button", { class: "btn-primary deal-btn", type: "button", onclick: () => {
      scene.classList.add("agreed");
      answer.textContent = D.agreed;
      btn.textContent = D.buttonAgain;
      heartBurst(burstLayer, true);
      if (navigator.vibrate) try { navigator.vibrate([30, 80, 30]); } catch (e) {}
    } }, D.button);
    const scene = h("section", { class: "scene scene-deal" }, [
      h("div", { class: "deal-emoji reveal", style: { "--d": "0.3s" }, "aria-hidden": "true" }, "🤝"),
      h("h2", { class: "script glow-text deal-title reveal", style: { "--d": "1s" } }, D.title),
      h("p", { class: "deal-line reveal", style: { "--d": "2.6s" } }, D.line),
      h("div", { class: "deal-action reveal", style: { "--d": "4.2s" } }, [burstLayer, btn]),
      answer,
      h("div", { class: "hug-actions reveal", style: { "--d": "6s" } }, [
        h("button", { class: "btn-ghost", type: "button", onclick: () => go(0) }, "Replay ↺"),
      ]),
    ]);
    const iv = setInterval(() => {
      if (!scene.isConnected) return clearInterval(iv);
      if (state.playing && !reduceMotion && !scene.classList.contains("agreed")) heartBurst(burstLayer, false);
    }, 2600);
    return scene;
  }

  /* ---------- the timeline ---------- */
  const steps = [{ key: "welcome", label: "Welcome", dur: 18, render: renderWelcome }]
    .concat(S.photos.map((_, i) => ({ key: "photo", label: "Photo " + (i + 1) + " of " + S.photos.length, dur: S.secondsPerPhoto || 8, render: () => renderPhoto(i), photo: i })))
    .concat([
      { key: "message", label: "A letter for you", dur: messageDuration(), render: renderMessage },
      { key: "gallery", label: "Memories", dur: Math.max(12, 4.5 + Math.min(9, S.photos.length) * 0.35 + 6), render: renderGallery },
    ])
    .concat(S.request.map((_, pg) => ({ key: "request", label: pg === 0 ? "My first love" : "Just for today", dur: requestDuration(pg), render: () => renderRequest(pg) })))
    .concat([
      { key: "deal", label: "Deal?", dur: 10, render: renderDeal, final: true },
    ]);

  const segs = steps.map((st) => {
    const fill = h("i");
    const seg = h("span", { class: "seg seg-" + st.key }, fill);
    progress.appendChild(seg);
    return { seg, fill };
  });

  const state = { idx: -1, elapsed: 0, playing: false, finished: false, last: null, autoPaused: false };

  function go(i) {
    i = Math.max(0, Math.min(steps.length - 1, i));
    const st = steps[i];
    state.idx = i; state.elapsed = 0; state.finished = false;
    // cinematic cross-fade: new scene fades in while the old one fades out
    stage.querySelectorAll(".scene:not(.leaving)").forEach((old) => {
      old.classList.add("leaving");
      setTimeout(() => old.remove(), 1300);
    });
    const el = st.render();
    stage.appendChild(el);
    app.dataset.scene = st.key;
    label.textContent = st.label;
    segs.forEach((s, k) => {
      s.seg.classList.toggle("done", k < i);
      s.seg.classList.toggle("current", k === i);
      s.fill.style.transform = k < i ? "scaleX(1)" : "scaleX(0)";
    });
    // preload the next photo(s)
    const next = steps[i + 1];
    if (next && next.photo != null) preload(S.photos[next.photo].src);
    if (st.key === "message") S.photos.slice(0, 9).forEach((p) => preload(p.src));
    if (!state.playing) setPlaying(true);
  }

  function setPlaying(on) {
    state.playing = on;
    state.last = null;
    app.classList.toggle("paused", !on);
    playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
    playBtn.classList.toggle("is-paused", !on);
  }

  function frame(now) {
    if (state.playing && state.idx >= 0 && !state.finished) {
      if (state.last != null) state.elapsed += Math.min(0.5, (now - state.last) / 1000);
      state.last = now;
      const st = steps[state.idx];
      const r = Math.min(1, state.elapsed / st.dur);
      segs[state.idx].fill.style.transform = "scaleX(" + r.toFixed(4) + ")";
      if (state.elapsed >= st.dur) {
        if (st.final) { state.finished = true; setPlaying(false); playBtn.setAttribute("aria-label", "Replay"); }
        else go(state.idx + 1);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* ---------- controls ---------- */
  const next = () => { if (state.idx < steps.length - 1) go(state.idx + 1); };
  const prev = () => go(state.elapsed < 1.5 ? state.idx - 1 : state.idx);
  const togglePlay = () => { if (state.finished) return go(0); setPlaying(!state.playing); };

  $("nextBtn").addEventListener("click", next);
  $("prevBtn").addEventListener("click", prev);
  playBtn.addEventListener("click", togglePlay);

  // swipe left / right anywhere on the story
  let sx = 0, sy = 0, st0 = 0, tracking = false;
  stage.addEventListener("pointerdown", (e) => { if (!e.isPrimary) return; tracking = true; sx = e.clientX; sy = e.clientY; st0 = Date.now(); });
  stage.addEventListener("pointerup", (e) => {
    if (!tracking) return; tracking = false;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - st0 < 900) dx < 0 ? next() : prev();
  });
  stage.addEventListener("pointercancel", () => { tracking = false; });

  document.addEventListener("keydown", (e) => {
    if (state.idx < 0) return;
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
    else if (e.key === " " && e.target === document.body) { e.preventDefault(); togglePlay(); }
    else if (e.key === "m" || e.key === "M") music.toggle();
  });

  /* ---------- music ---------- */
  const music = new window.Music(S.music);
  music.onchange = (on) => {
    musicBtn.classList.toggle("off", !on);
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
  };
  musicBtn.addEventListener("click", () => { music.unlock(); music.toggle(); });
  // any touch can revive audio that the system interrupted
  document.addEventListener("pointerdown", () => music.recover(), { passive: true });

  /* ---------- screen wake lock (phones dim after ~30 s otherwise) ---------- */
  let wakeLock = null;
  async function keepAwake() {
    try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } } catch (e) { wakeLock = null; }
  }

  document.addEventListener("visibilitychange", () => {
    if (state.idx < 0) return;
    if (document.hidden) {
      if (state.playing) { state.autoPaused = true; setPlaying(false); }
      music.suspend();
    } else {
      if (state.autoPaused) { state.autoPaused = false; setPlaying(true); }
      music.recover();
      keepAwake();
    }
  });

  /* ---------- ambient hearts & sparkles (few, transform/opacity only) ---------- */
  (function ambient() {
    if (reduceMotion) return;
    const layer = $("floaters");
    const small = Math.min(window.innerWidth, window.innerHeight) < 500;
    const hearts = small ? 7 : 11, sparks = small ? 8 : 12;
    for (let i = 0; i < hearts; i++) {
      const el = h("span", { class: "floater", style: {
        left: (Math.random() * 96).toFixed(1) + "%",
        "--size": (10 + Math.random() * 16).toFixed(0) + "px",
        "--dur": (14 + Math.random() * 12).toFixed(1) + "s",
        "--delay": (-Math.random() * 24).toFixed(1) + "s",
        "--sway": ((Math.random() * 2 - 1) * 40).toFixed(0) + "px",
        "--o": (0.18 + Math.random() * 0.3).toFixed(2),
      } }, heartSvg());
      layer.appendChild(el);
    }
    for (let i = 0; i < sparks; i++) {
      layer.appendChild(h("span", { class: "spark", style: {
        left: (Math.random() * 100).toFixed(1) + "%", top: (Math.random() * 100).toFixed(1) + "%",
        "--dur": (2.5 + Math.random() * 3).toFixed(1) + "s", "--delay": (-Math.random() * 5).toFixed(1) + "s",
      } }));
    }
  })();

  /* ---------- the opening tap ---------- */
  preload(S.photos[0] && S.photos[0].src);
  document.querySelector(".intro-name").textContent = S.name;
  document.title = "For " + S.name + " ❤️";

  function begin(withMusic) {
    if (withMusic) { music.unlock(); music.play(); } else music.onchange(false);
    const intro = $("intro");
    intro.classList.add("gone");
    setTimeout(() => intro.remove(), 1400);
    $("topbar").hidden = false; $("controls").hidden = false;
    keepAwake();
    if (withMusic && window.matchMedia("(pointer: coarse)").matches && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    }
    go(startAt);
  }

  // dev helper: ?step=N jumps straight to a step (no music)
  const qs = new URLSearchParams(location.search);
  const startAt = Math.max(0, parseInt(qs.get("step") || "0", 10) || 0);
  $("startBtn").addEventListener("click", () => begin(true));
  if (qs.has("step")) begin(false);
})();
