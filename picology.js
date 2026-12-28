// =========================================================================
// MODULE: PICOLOGY — PURE RANDOM NON-REPEATING IMAGE VIEWER (picology.js)
// تمام‌صفحه: نمایش افقی (قفل چرخش صفحه، با چرخش جایگزین در مرورگرهایی که
// قفل چرخش ندارند) + زوم دو انگشتی، جابه‌جایی و دابل‌تپ روی عکس.
// =========================================================================
window.PicologyModule = (function() {
  const seenKeys = new Set();
  let currentSeed = "";
  let nextPreloadedSeed = "";
  let isTransitioning = false;
  let retryCount = 0;
  let isFallbackFullscreen = false;
  let orientationLocked = false;

  // وضعیت زوم در حالت تمام‌صفحه
  const zoom = { scale: 1, x: 0, y: 0 };
  const pointers = new Map();
  let pinchStart = null;
  let panStart = null;
  let tapCandidate = null;
  let lastTap = { time: 0, x: 0, y: 0 };
  let pendingNextTimer = null;
  let suppressClickUntil = 0;

  function imageUrl(seed, large) {
    return large
      ? "https://picsum.photos/seed/" + encodeURIComponent(seed) + "/1920/1200"
      : "https://picsum.photos/seed/" + encodeURIComponent(seed) + "/1280/800";
  }

  function injectPicologyStyles() {
    const oldSt = document.getElementById("picology-pure-styles");
    if (oldSt) oldSt.remove();

    const st = document.createElement("style");
    st.id = "picology-pure-styles";
    st.textContent = `
      .picology-wrap {
        position: relative;
        background: rgba(12, 18, 36, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 20px;
        padding: 12px;
        margin-bottom: 15px;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
        box-sizing: border-box;
      }
      .picology-header-row {
        display: flex !important;
        align-items: center !important;
        justify-content: space-between !important;
        gap: 8px;
        margin-bottom: 10px;
        width: 100%;
      }
      .picology-title {
        font-size: 0.84rem;
        font-weight: 900;
        color: #f5c56b;
      }
      .picology-fs-btn {
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 34px;
        height: 34px;
        flex-shrink: 0;
        border-radius: 10px;
        border: 1px solid rgba(245, 197, 107, 0.45);
        background: rgba(255, 255, 255, 0.08);
        color: #fef08a;
        font-size: 0.95rem;
        line-height: 1;
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
      }
      .picology-fs-btn:active {
        transform: scale(0.94);
        background: rgba(245, 197, 107, 0.22);
        border-color: #f5c56b;
      }
      .picology-stage {
        position: relative;
        width: 100%;
        min-height: 240px;
        max-height: 420px;
        border-radius: 14px;
        overflow: hidden;
        background: rgba(4, 7, 16, 0.85);
        cursor: pointer;
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .picology-img {
        width: 100%;
        height: auto;
        max-height: 420px;
        object-fit: cover;
        display: block;
        opacity: 1;
        transition: opacity 0.35s ease, transform 0.35s ease;
        -webkit-user-drag: none;
      }
      .picology-img.fading {
        opacity: 0;
        transform: scale(0.985);
      }
      .picology-loader {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.78rem;
        color: #94a3b8;
        background: rgba(4, 7, 16, 0.65);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.25s ease;
      }
      .picology-loader.show {
        opacity: 1;
      }
      .picology-zoom-hint {
        position: absolute;
        bottom: 14px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(2, 6, 23, 0.72);
        color: #e2e8f0;
        font-size: 0.72rem;
        padding: 6px 14px;
        border-radius: 999px;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.4s ease;
        white-space: nowrap;
        z-index: 5;
      }
      .picology-zoom-hint.show { opacity: 1; }

      /* حالت تمام‌صفحه */
      .picology-wrap.is-fullscreen,
      .picology-wrap:fullscreen,
      .picology-wrap:-webkit-full-screen {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        max-width: none;
        margin: 0;
        border-radius: 0;
        border: none;
        z-index: 99999;
        background: #000000;
        display: block;
        padding: 0;
      }
      .picology-wrap.is-fullscreen .picology-header-row,
      .picology-wrap:fullscreen .picology-header-row,
      .picology-wrap:-webkit-full-screen .picology-header-row {
        position: absolute;
        top: 0;
        right: 0;
        left: 0;
        z-index: 10;
        margin: 0;
        padding: 10px 14px;
        box-sizing: border-box;
        background: linear-gradient(to bottom, rgba(0,0,0,0.55), rgba(0,0,0,0));
      }
      .picology-wrap.is-fullscreen .picology-stage,
      .picology-wrap:fullscreen .picology-stage,
      .picology-wrap:-webkit-full-screen .picology-stage {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        min-height: 0;
        max-height: none;
        border-radius: 0;
        background: #000000;
        touch-action: none;
      }
      .picology-wrap.is-fullscreen .picology-img,
      .picology-wrap:fullscreen .picology-img,
      .picology-wrap:-webkit-full-screen .picology-img {
        width: 100%;
        height: 100%;
        max-height: none;
        object-fit: contain;
        transition: opacity 0.35s ease;
        will-change: transform;
      }

      /* اگر قفل چرخش در دسترس نباشد و گوشی عمودی باشد، صحنه ۹۰ درجه
         می‌چرخد تا عکس افقی دیده شود؛ کافی است گوشی را بچرخانی. */
      @media (orientation: portrait) {
        .picology-wrap.is-fullscreen .picology-stage,
        .picology-wrap:fullscreen .picology-stage,
        .picology-wrap:-webkit-full-screen .picology-stage {
          inset: auto;
          top: 50%;
          left: 50%;
          width: 100vh;
          height: 100vw;
          transform: translate(-50%, -50%) rotate(90deg);
        }
      }
    `;
    document.head.appendChild(st);
  }

  function generateUniqueSeed() {
    let seed = "";
    let attempts = 0;
    do {
      const rndA = Math.floor(Math.random() * 900000000) + 100000000;
      const rndB = Math.floor(Math.random() * 100000);
      seed = Date.now().toString(36) + "_" + rndA.toString(36) + "_" + rndB.toString(36);
      attempts++;
      if (seenKeys.size > 400) seenKeys.clear();
    } while (seenKeys.has(seed) && attempts < 20);

    seenKeys.add(seed);
    return seed;
  }

  function preloadNextImage() {
    const candidate = generateUniqueSeed();
    const preImg = new Image();
    preImg.onload = function() {
      nextPreloadedSeed = candidate;
    };
    preImg.onerror = function() {
      nextPreloadedSeed = "";
    };
    preImg.src = imageUrl(candidate, false);
  }

  // ---------- زوم و جابه‌جایی ----------
  function isCurrentlyFullscreen() {
    const wrapEl = document.getElementById("picologyWrapBox");
    const nativeFsEl = document.fullscreenElement || document.webkitFullscreenElement;
    return Boolean((wrapEl && nativeFsEl === wrapEl) || isFallbackFullscreen);
  }

  // وقتی صحنه با CSS چرخیده است، حرکت انگشت روی صفحه باید به مختصات
  // محلی صحنه تبدیل شود.
  function isStageRotated() {
    return isCurrentlyFullscreen() && !orientationLocked &&
      window.matchMedia && window.matchMedia("(orientation: portrait)").matches;
  }

  function toLocalDelta(dx, dy) {
    return isStageRotated() ? { x: dy, y: -dx } : { x: dx, y: dy };
  }

  function clampZoom() {
    zoom.scale = Math.min(5, Math.max(1, zoom.scale));
    const stage = document.getElementById("picologyStageBox");
    if (!stage || zoom.scale <= 1) {
      zoom.x = 0;
      zoom.y = 0;
      return;
    }
    const maxX = (stage.clientWidth * zoom.scale - stage.clientWidth) / 2 + 40;
    const maxY = (stage.clientHeight * zoom.scale - stage.clientHeight) / 2 + 40;
    zoom.x = Math.min(maxX, Math.max(-maxX, zoom.x));
    zoom.y = Math.min(maxY, Math.max(-maxY, zoom.y));
  }

  function applyZoom(smooth) {
    const imgEl = document.getElementById("picologyImgEl");
    if (!imgEl) return;
    clampZoom();
    imgEl.style.transition = smooth
      ? "opacity 0.35s ease, transform 0.3s ease"
      : "opacity 0.35s ease";
    imgEl.style.transform =
      "translate(" + zoom.x + "px, " + zoom.y + "px) scale(" + zoom.scale + ")";
  }

  function resetZoom(smooth) {
    zoom.scale = 1;
    zoom.x = 0;
    zoom.y = 0;
    pinchStart = null;
    panStart = null;
    applyZoom(smooth);
  }

  function showZoomHint() {
    const hint = document.getElementById("picologyZoomHint");
    if (!hint) return;
    hint.classList.add("show");
    setTimeout(() => hint.classList.remove("show"), 2600);
  }

  function toggleDoubleTapZoom(clientX, clientY) {
    const stage = document.getElementById("picologyStageBox");
    if (zoom.scale > 1) {
      resetZoom(true);
      return;
    }
    if (stage) {
      const rect = stage.getBoundingClientRect();
      const off = toLocalDelta(
        clientX - (rect.left + rect.width / 2),
        clientY - (rect.top + rect.height / 2)
      );
      zoom.scale = 2.5;
      zoom.x = -off.x * (zoom.scale - 1);
      zoom.y = -off.y * (zoom.scale - 1);
    } else {
      zoom.scale = 2.5;
    }
    applyZoom(true);
  }

  function bindStageGestures(stage) {
    if (!stage || stage.dataset.gesturesBound) return;
    stage.dataset.gesturesBound = "1";

    stage.addEventListener("pointerdown", (ev) => {
      if (!isCurrentlyFullscreen()) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      try { stage.setPointerCapture(ev.pointerId); } catch (e) {}

      if (pointers.size === 2) {
        const pts = Array.from(pointers.values());
        pinchStart = {
          dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
          scale: zoom.scale,
          mid: { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 },
          x: zoom.x,
          y: zoom.y
        };
        panStart = null;
        tapCandidate = null;
        if (pendingNextTimer) { clearTimeout(pendingNextTimer); pendingNextTimer = null; }
      } else if (pointers.size === 1) {
        panStart = { x: ev.clientX, y: ev.clientY, zx: zoom.x, zy: zoom.y, moved: false };
        tapCandidate = { time: Date.now(), x: ev.clientX, y: ev.clientY };
      }
    });

    stage.addEventListener("pointermove", (ev) => {
      if (!isCurrentlyFullscreen() || !pointers.has(ev.pointerId)) return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (pointers.size === 2 && pinchStart) {
        const pts = Array.from(pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
        if (pinchStart.dist > 0) {
          zoom.scale = pinchStart.scale * (dist / pinchStart.dist);
        }
        const d = toLocalDelta(mid.x - pinchStart.mid.x, mid.y - pinchStart.mid.y);
        zoom.x = pinchStart.x + d.x;
        zoom.y = pinchStart.y + d.y;
        applyZoom(false);
        suppressClickUntil = Date.now() + 400;
      } else if (pointers.size === 1 && panStart && zoom.scale > 1) {
        const d = toLocalDelta(ev.clientX - panStart.x, ev.clientY - panStart.y);
        if (Math.abs(d.x) + Math.abs(d.y) > 6) panStart.moved = true;
        zoom.x = panStart.zx + d.x;
        zoom.y = panStart.zy + d.y;
        applyZoom(false);
        if (panStart.moved) suppressClickUntil = Date.now() + 400;
      }
    });

    function endPointer(ev) {
      const wasPinching = pointers.size === 2;
      pointers.delete(ev.pointerId);

      if (wasPinching) {
        pinchStart = null;
        suppressClickUntil = Date.now() + 400;
        if (zoom.scale < 1.05) resetZoom(true);
        // انگشت باقی‌مانده از همین‌جا مبنای جابه‌جایی می‌شود
        if (pointers.size === 1) {
          const p = Array.from(pointers.values())[0];
          panStart = { x: p.x, y: p.y, zx: zoom.x, zy: zoom.y, moved: true };
        }
        tapCandidate = null;
        return;
      }

      if (pointers.size > 0) return;
      panStart = null;

      // تشخیص تپ و دابل‌تپ در حالت تمام‌صفحه
      if (isCurrentlyFullscreen() && tapCandidate) {
        const dt = Date.now() - tapCandidate.time;
        const movedDist = Math.hypot(ev.clientX - tapCandidate.x, ev.clientY - tapCandidate.y);
        tapCandidate = null;
        if (dt < 350 && movedDist < 24 && Date.now() >= suppressClickUntil) {
          const now = Date.now();
          const isDouble = now - lastTap.time < 380 &&
            Math.hypot(ev.clientX - lastTap.x, ev.clientY - lastTap.y) < 48;
          if (isDouble) {
            lastTap = { time: 0, x: 0, y: 0 };
            if (pendingNextTimer) { clearTimeout(pendingNextTimer); pendingNextTimer = null; }
            suppressClickUntil = Date.now() + 500;
            toggleDoubleTapZoom(ev.clientX, ev.clientY);
          } else {
            lastTap = { time: now, x: ev.clientX, y: ev.clientY };
            // عکس بعدی با کمی تأخیر می‌آید تا دابل‌تپ فرصت داشته باشد
            if (zoom.scale <= 1) {
              if (pendingNextTimer) clearTimeout(pendingNextTimer);
              pendingNextTimer = setTimeout(() => {
                pendingNextTimer = null;
                window.nextPicologyPhoto();
              }, 340);
            }
          }
        }
      }
    }

    stage.addEventListener("pointerup", endPointer);
    stage.addEventListener("pointercancel", endPointer);

    // زوم با چرخ موس در دسکتاپ
    stage.addEventListener("wheel", (ev) => {
      if (!isCurrentlyFullscreen()) return;
      ev.preventDefault();
      zoom.scale *= ev.deltaY < 0 ? 1.12 : 0.89;
      if (zoom.scale < 1.05) resetZoom(true);
      else applyZoom(false);
    }, { passive: false });
  }

  function showImage(seed) {
    const imgEl = document.getElementById("picologyImgEl");
    const loaderEl = document.getElementById("picologyLoaderEl");
    if (!imgEl) return;

    isTransitioning = true;
    resetZoom(false);
    imgEl.classList.add("fading");
    if (loaderEl) loaderEl.classList.add("show");

    const url = imageUrl(seed, isCurrentlyFullscreen());
    const tempImg = new Image();
    tempImg.onload = function() {
      retryCount = 0;
      currentSeed = seed;
      imgEl.src = url;
      requestAnimationFrame(() => {
        imgEl.classList.remove("fading");
        if (loaderEl) loaderEl.classList.remove("show");
        isTransitioning = false;
      });
      preloadNextImage();
    };
    tempImg.onerror = function() {
      retryCount++;
      if (retryCount <= 6) {
        showImage(generateUniqueSeed());
      } else {
        retryCount = 0;
        if (loaderEl) loaderEl.classList.remove("show");
        imgEl.classList.remove("fading");
        isTransitioning = false;
      }
    };
    tempImg.src = url;
  }

  function syncFullscreenIcon() {
    const btn = document.getElementById("picologyFsBtn");
    if (!btn) return;
    btn.textContent = isCurrentlyFullscreen() ? "↙️" : "⛶";
    btn.title = isCurrentlyFullscreen() ? "خروج از تمام‌صفحه" : "نمایش تمام‌صفحه";
  }

  async function lockLandscape() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock("landscape");
        orientationLocked = true;
        return;
      }
    } catch (e) {}
    orientationLocked = false;
  }

  function unlockOrientation() {
    try {
      if (screen.orientation && screen.orientation.unlock) {
        screen.orientation.unlock();
      }
    } catch (e) {}
    orientationLocked = false;
  }

  function onEnterFullscreen() {
    // نسخه‌ی بزرگ‌تر همان عکس برای زوم باکیفیت
    const imgEl = document.getElementById("picologyImgEl");
    if (imgEl && currentSeed) imgEl.src = imageUrl(currentSeed, true);
    resetZoom(false);
    showZoomHint();
    syncFullscreenIcon();
  }

  function onExitFullscreen() {
    unlockOrientation();
    resetZoom(false);
    pointers.clear();
    if (pendingNextTimer) { clearTimeout(pendingNextTimer); pendingNextTimer = null; }
    syncFullscreenIcon();
  }

  window.togglePicologyFullscreen = async function(ev) {
    if (ev) ev.stopPropagation();
    const wrapEl = document.getElementById("picologyWrapBox");
    if (!wrapEl) return;

    const nativeFsEl = document.fullscreenElement || document.webkitFullscreenElement;

    if (nativeFsEl || isFallbackFullscreen) {
      isFallbackFullscreen = false;
      wrapEl.classList.remove("is-fullscreen");
      if (nativeFsEl) {
        const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
        if (exitFn) {
          try { await exitFn.call(document); } catch (e) {}
        }
      }
      onExitFullscreen();
      return;
    }

    const reqFn = wrapEl.requestFullscreen || wrapEl.webkitRequestFullscreen;
    if (reqFn) {
      try {
        await reqFn.call(wrapEl);
        await lockLandscape();
        onEnterFullscreen();
        return;
      } catch (e) {}
    }

    // جایگزین: پوشش تمام‌صفحه‌ی داخلی + تلاش برای قفل افقی
    isFallbackFullscreen = true;
    wrapEl.classList.add("is-fullscreen");
    await lockLandscape();
    onEnterFullscreen();
  };

  function handleFullscreenChange() {
    const wrapEl = document.getElementById("picologyWrapBox");
    const nativeFsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!nativeFsEl && wrapEl && !isFallbackFullscreen) {
      wrapEl.classList.remove("is-fullscreen");
      onExitFullscreen();
    }
    syncFullscreenIcon();
  }

  document.addEventListener("fullscreenchange", handleFullscreenChange);
  document.addEventListener("webkitfullscreenchange", handleFullscreenChange);

  window.nextPicologyPhoto = function() {
    if (isTransitioning) return;
    if (nextPreloadedSeed) {
      const readySeed = nextPreloadedSeed;
      nextPreloadedSeed = "";
      showImage(readySeed);
    } else {
      showImage(generateUniqueSeed());
    }
  };

  function render() {
    injectPicologyStyles();
    const mount = document.getElementById("picologyMount");
    if (!mount) return;

    if (!document.getElementById("picologyStageBox")) {
      mount.innerHTML =
        '<div id="picologyWrapBox" class="picology-wrap">' +
          '<div class="picology-header-row">' +
            '<div class="picology-title">🖼️ پیکولوژی</div>' +
            '<button id="picologyFsBtn" type="button" class="picology-fs-btn" title="نمایش تمام‌صفحه" aria-label="نمایش تمام‌صفحه" onclick="window.togglePicologyFullscreen(event)">⛶</button>' +
          '</div>' +
          '<div id="picologyStageBox" class="picology-stage" onclick="if (!window.PicologyModule.isFullscreen()) window.nextPicologyPhoto()">' +
            '<img id="picologyImgEl" class="picology-img" alt="" draggable="false" />' +
            '<div id="picologyLoaderEl" class="picology-loader show">...</div>' +
            '<div id="picologyZoomHint" class="picology-zoom-hint">با دو انگشت عکس را بزرگ کن؛ دابل‌تپ هم زوم می‌کند</div>' +
          '</div>' +
        '</div>';
    }

    bindStageGestures(document.getElementById("picologyStageBox"));
    syncFullscreenIcon();

    if (!currentSeed) {
      showImage(generateUniqueSeed());
    }
  }

  setTimeout(render, 200);
  window.addEventListener("DOMContentLoaded", () => setTimeout(render, 200));

  return {
    render,
    next: window.nextPicologyPhoto,
    toggleFullscreen: window.togglePicologyFullscreen,
    isFullscreen: isCurrentlyFullscreen
  };
})();
