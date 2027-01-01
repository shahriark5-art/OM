// =========================================================================
// MODULE: BUBBLE HOME (bubbles.js)
// صفحه‌ی اصلی حبابی: هر بخش یک حباب زنده است؛ لمس حباب پنل کشویی همان
// بخش را از پایین باز می‌کند و داک پایین پنل امکان جابه‌جایی مستقیم
// بین بخش‌ها را می‌دهد. پیرمرد در مرکز آسمان حضور دارد.
// =========================================================================
window.BubbleHome = (function () {
  // خودبه‌روزرسانی: اگر نسخه‌ی تازه‌ای روی سایت بود، یک بار خودکار رفرش کن
  (function selfUpdate() {
    try {
      const cur = (document.querySelector('script[src*="bubbles.js"]') || {}).src || "";
      const curV = (cur.match(/bubbles\.js\?v=([\d.]+)/) || [])[1];
      if (!curV || sessionStorage.getItem("oldman_self_updated") === curV) return;
      fetch("index.html?u=" + Date.now(), { cache: "no-store" })
        .then(r => r.text())
        .then(html => {
          const m = html.match(/bubbles\.js\?v=([\d.]+)/);
          if (m && m[1] !== curV) {
            sessionStorage.setItem("oldman_self_updated", m[1]);
            location.reload();
          }
        }).catch(() => {});
    } catch (e) {}
  })();

  const PANELS = [
    { id: "luck", icon: "🌊", label: "هم‌نوایی", cls: "b-luck" },
    { id: "gems", icon: "💎", label: "نگین امروز", cls: "b-gems" },
    { id: "bodygraph", icon: "🪐", label: "بادی‌گراف", cls: "b-body" },
    { id: "channels", icon: "🔗", label: "کانال‌ها", cls: "b-channels" },
    { id: "weather", icon: "🌦️", label: "رادار موج", cls: "b-weather" },
    { id: "lunar", icon: "🌕", label: "قطب‌نما", cls: "b-lunar" },
    { id: "env", icon: "🌿", label: "محیط‌سنج", cls: "b-env" },
    { id: "condition", icon: "🪞", label: "شرطی‌سازی", cls: "b-condition" },
    { id: "advanced", icon: "🧬", label: "لایه‌های عمیق", cls: "b-advanced" },
    { id: "picology", icon: "🖼️", label: "پیکولوژی", cls: "b-picology" }
  ];
  const LINKS = [
    { id: "oracle", icon: "🧙‍♂️", label: "پیرمرد", href: "oracle.html" },
    { id: "dreams", icon: "🌙", label: "رویاها", href: "dreams.html" },
    { id: "sky", icon: "🔭", label: "تلسکوپ", href: "sky.html" },
    { id: "komax", icon: "✦", label: "Komax", href: "komax.html" },
    { id: "settings", icon: "⚙️", label: "تنظیمات", action: "settings" }
  ];

  let openPanelId = null;

  // ---------- پیرمرد: تصویر برداری اختصاصی ----------
  function oldmanSvg() {
    return `
    <svg class="oldman-svg" viewBox="0 0 220 240" role="img" aria-label="پیرمرد">
      <defs>
        <radialGradient id="omHalo" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stop-color="#fde68a" stop-opacity="0.5"/>
          <stop offset="55%" stop-color="#f5c56b" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#f5c56b" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="omSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#f3c79b"/>
          <stop offset="100%" stop-color="#d99a68"/>
        </linearGradient>
        <linearGradient id="omBeard" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="70%" stop-color="#e8e4da"/>
          <stop offset="100%" stop-color="#c9c2b2"/>
        </linearGradient>
        <linearGradient id="omRobe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#155e63"/>
          <stop offset="100%" stop-color="#0a2e3d"/>
        </linearGradient>
        <linearGradient id="omTurban" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fdf6e3"/>
          <stop offset="100%" stop-color="#e3d3ac"/>
        </linearGradient>
      </defs>

      <circle cx="110" cy="105" r="102" fill="url(#omHalo)"/>
      <circle cx="110" cy="102" r="86" fill="none" stroke="rgba(245,197,107,0.35)" stroke-width="1.4" stroke-dasharray="2 7"/>
      <g fill="#fde68a">
        <path d="M28 52 l2.2 5.4 5.4 2.2 -5.4 2.2 -2.2 5.4 -2.2 -5.4 -5.4 -2.2 5.4 -2.2 Z"/>
        <path d="M188 40 l1.8 4.4 4.4 1.8 -4.4 1.8 -1.8 4.4 -1.8 -4.4 -4.4 -1.8 4.4 -1.8 Z"/>
        <circle cx="196" cy="96" r="2.2"/><circle cx="20" cy="112" r="1.8"/>
        <circle cx="168" cy="18" r="1.6"/><circle cx="52" cy="22" r="1.6"/>
      </g>

      <!-- تن‌پوش -->
      <path d="M110 168 C 66 168 40 196 34 240 L 186 240 C 180 196 154 168 110 168 Z" fill="url(#omRobe)"/>
      <path d="M110 168 L 92 240 L 128 240 Z" fill="rgba(245,197,107,0.16)"/>
      <path d="M92 176 L 110 202 L 128 176" fill="none" stroke="#f5c56b" stroke-width="3" stroke-linecap="round"/>
      <circle cx="110" cy="210" r="6" fill="#0ea5e9" stroke="#f5c56b" stroke-width="2"/>

      <!-- ریش بلند -->
      <path d="M72 108 C 66 152 78 196 110 216 C 142 196 154 152 148 108 C 140 132 128 142 110 142 C 92 142 80 132 72 108 Z" fill="url(#omBeard)"/>
      <path d="M88 140 C 90 168 98 192 110 204 C 122 192 130 168 132 140" fill="none" stroke="rgba(160,150,130,0.45)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M78 128 C 80 156 90 184 102 198" fill="none" stroke="rgba(160,150,130,0.35)" stroke-width="2" stroke-linecap="round"/>
      <path d="M142 128 C 140 156 130 184 118 198" fill="none" stroke="rgba(160,150,130,0.35)" stroke-width="2" stroke-linecap="round"/>

      <!-- صورت -->
      <ellipse cx="110" cy="96" rx="37" ry="42" fill="url(#omSkin)"/>
      <ellipse cx="72" cy="100" rx="7" ry="11" fill="#e2a878"/>
      <ellipse cx="148" cy="100" rx="7" ry="11" fill="#e2a878"/>
      <!-- گونه‌ها -->
      <ellipse cx="88" cy="112" rx="9" ry="6" fill="rgba(220,120,90,0.28)"/>
      <ellipse cx="132" cy="112" rx="9" ry="6" fill="rgba(220,120,90,0.28)"/>
      <!-- بینی -->
      <path d="M110 96 C 107 106 106 112 104 117 C 107 121 113 121 116 117 C 114 112 113 106 110 96 Z" fill="rgba(190,120,75,0.55)"/>
      <!-- چشم‌های مهربان -->
      <path d="M84 94 Q 92 88 100 94" fill="none" stroke="#4a2f22" stroke-width="3" stroke-linecap="round"/>
      <path d="M120 94 Q 128 88 136 94" fill="none" stroke="#4a2f22" stroke-width="3" stroke-linecap="round"/>
      <circle cx="92" cy="96" r="3.1" fill="#33231a"/>
      <circle cx="128" cy="96" r="3.1" fill="#33231a"/>
      <circle cx="93.2" cy="94.8" r="1.1" fill="#fff"/>
      <circle cx="129.2" cy="94.8" r="1.1" fill="#fff"/>
      <!-- ابروهای سپید -->
      <path d="M82 84 Q 92 78 102 83" fill="none" stroke="#f4efe2" stroke-width="5" stroke-linecap="round"/>
      <path d="M118 83 Q 128 78 138 84" fill="none" stroke="#f4efe2" stroke-width="5" stroke-linecap="round"/>
      <!-- لبخند آرام زیر سبیل -->
      <path d="M92 126 Q 110 136 128 126 Q 120 142 110 142 Q 100 142 92 126 Z" fill="url(#omBeard)"/>
      <path d="M100 131 Q 110 137 120 131" fill="none" stroke="#b06a4a" stroke-width="2.6" stroke-linecap="round"/>

      <!-- عمامه -->
      <path d="M68 78 C 62 44 84 26 110 26 C 136 26 158 44 152 78 C 140 64 126 58 110 58 C 94 58 80 64 68 78 Z" fill="url(#omTurban)"/>
      <path d="M70 66 C 86 50 134 50 150 66" fill="none" stroke="rgba(180,155,100,0.6)" stroke-width="3" stroke-linecap="round"/>
      <path d="M76 48 C 92 36 128 36 144 48" fill="none" stroke="rgba(180,155,100,0.45)" stroke-width="3" stroke-linecap="round"/>
      <path d="M110 26 C 104 14 114 6 124 10 C 116 14 114 20 116 28 Z" fill="#f5c56b"/>
      <circle cx="110" cy="52" r="8" fill="#0ea5e9" stroke="#f5c56b" stroke-width="2.6"/>
      <circle cx="107.4" cy="49.4" r="2.4" fill="#e0f2fe"/>
    </svg>`;
  }

  // ---------- گرافیک نگین: انگشتر نقره با سنگ تراش‌خورده ----------
  function gemSvg(color) {
    const c = color || "#e2e8f0";
    return `
    <svg class="bubble-gem-svg" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="gemGlow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stop-color="${c}" stop-opacity="0.55"/>
          <stop offset="100%" stop-color="${c}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="gemFace" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="35%" stop-color="${c}"/>
          <stop offset="100%" stop-color="${c}"/>
        </linearGradient>
      </defs>
      <circle cx="50" cy="46" r="42" fill="url(#gemGlow)"/>
      <circle cx="50" cy="58" r="27" fill="none" stroke="#cbd5e1" stroke-width="6"/>
      <circle cx="50" cy="58" r="27" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-dasharray="40 130" stroke-linecap="round" transform="rotate(-50 50 58)"/>
      <polygon points="50,12 68,30 60,52 40,52 32,30" fill="url(#gemFace)" stroke="rgba(255,255,255,0.75)" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="50,12 68,30 50,36 32,30" fill="rgba(255,255,255,0.5)"/>
      <polygon points="50,36 60,52 40,52" fill="rgba(0,0,0,0.16)"/>
      <path d="M38 22 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" fill="#fff"/>
    </svg>`;
  }

  function bubbleHtml(b, mini) {
    return `<button type="button" class="bubble ${b.cls || ""} ${mini ? "bubble-mini" : ""}"
      data-bubble="${b.id}" aria-label="${b.label}" onclick="window.BubbleHome.tap('${b.id}')">
      <span class="bubble-icon" id="bubbleIcon-${b.id}">${b.icon}</span>
      <span class="bubble-live" id="bubbleLive-${b.id}"></span>
      <span class="bubble-label">${b.label}</span>
    </button>`;
  }

  function linkBubbleHtml(b) {
    const click = b.action === "settings"
      ? "window.BubbleHome.open('settings')"
      : "location.href='" + b.href + "'";
    return `<button type="button" class="bubble bubble-link" data-bubble="${b.id}"
      aria-label="${b.label}" onclick="${click}">
      <span class="bubble-icon">${b.icon}</span>
      <span class="bubble-label">${b.label}</span>
    </button>`;
  }

  function renderSky() {
    const sky = document.getElementById("bubbleSky");
    const prefs = window.OldmanPrefs ? window.OldmanPrefs() : {};
    PANELS.forEach(pn => {
      const el = sky && sky.querySelector('[data-bubble="' + pn.id + '"]');
      if (el) el.style.display = (prefs.bubbleHidden && prefs.bubbleHidden[pn.id]) ? "none" : "";
    });
    if (!sky || sky.dataset.rendered) return;
    sky.dataset.rendered = "1";
    sky.innerHTML = `
      <div class="oldman-wrap" onclick="location.href='oracle.html'" title="گفتگو با پیرمرد">
        ${oldmanSvg()}
      </div>
      ${PANELS.map(b => bubbleHtml(b)).join("")}
      <div class="bubble-link-row">${LINKS.map(linkBubbleHtml).join("")}</div>`;
    randomizeBubbles(sky);
    initTilt(sky);
  }

  // مدار دایره‌ای سه‌بعدی تخت: چرخش نرم با transform، متن و آیکون داخل حباب می‌مانند
  let orbitRot = 0, orbitVel = 0, orbitSky = null, orbitPanels = [], orbitDragging = false, orbitTarget = null;
  function orbitLayout() {
    if (!orbitSky) return;
    const W = orbitSky.clientWidth || window.innerWidth;
    const H = orbitSky.clientHeight || window.innerHeight;
    const cx = W / 2, cy = H * 0.555, rx = W * 0.375, ry = H * 0.155;
    const base = 112 * ((window.OldmanPrefs ? window.OldmanPrefs().bubbleScale : 1) || 1);
    const n = orbitPanels.length;
    orbitPanels.forEach((p, i) => {
      const el = orbitSky.querySelector('[data-bubble="' + p.id + '"]');
      if (!el) return;
      const a = orbitRot + (i * 2 * Math.PI) / n;
      const depth = (Math.cos(a) + 1) / 2;
      const scale = 0.5 + 0.62 * depth;
      const x = cx + rx * Math.sin(a);
      const y = cy + ry * Math.cos(a);
      el.style.left = "0px"; el.style.right = "auto"; el.style.top = "0px";
      el.style.width = base + "px"; el.style.height = base + "px";
      el.style.transform = "translate3d(" + (x - base / 2).toFixed(1) + "px," + (y - base / 2).toFixed(1) + "px,0) scale(" + scale.toFixed(3) + ")";
      el.style.zIndex = String(2 + Math.round(depth * 10));
      el.style.opacity = String(0.4 + 0.6 * depth);
      el.style.filter = "brightness(" + (0.6 + 0.5 * depth).toFixed(2) + ")";
      el.dataset.depth = depth.toFixed(2);
    });
  }
  function orbitLoop() {
    if (!orbitDragging) {
      if (orbitTarget !== null) {
        const d = orbitTarget - orbitRot;
        orbitRot += d * 0.12;
        if (Math.abs(d) < 0.001) { orbitRot = orbitTarget; orbitTarget = null; }
        orbitLayout();
      } else if (Math.abs(orbitVel) > 0.0004) {
        orbitRot += orbitVel;
        orbitVel *= 0.95;
        orbitLayout();
        if (Math.abs(orbitVel) <= 0.004) {
          const n = orbitPanels.length || 10, step = (2 * Math.PI) / n;
          orbitTarget = Math.round(orbitRot / step) * step;
          orbitVel = 0;
        }
      }
    }
    requestAnimationFrame(orbitLoop);
  }
  function randomizeBubbles(sky) {
    orbitSky = sky;
    const prefs = window.OldmanPrefs ? window.OldmanPrefs() : {};
    orbitPanels = PANELS.filter(p => !(prefs.bubbleHidden && prefs.bubbleHidden[p.id]));
    orbitRot = Math.random() * Math.PI * 2;
    orbitLayout();
    if (sky.dataset.orbitBound) return;
    sky.dataset.orbitBound = "1";
    sky.style.touchAction = "pan-y";
    let lastX = 0, lastT = 0;
    sky.addEventListener("pointerdown", e => {
      if (e.target.closest(".bubble-link-row") || e.target.closest(".oldman-wrap")) return;
      // چرخش فقط روی نوار مدار؛ بقیه‌ی صفحه برای رفرش و لمس آزاد است
      const rect = sky.getBoundingClientRect();
      const py = e.clientY - rect.top;
      const cy = rect.height * 0.555, band = rect.height * 0.155 + 78;
      if (py < cy - band || py > cy + band) return;
      orbitDragging = true; orbitTarget = null; orbitVel = 0;
      lastX = e.clientX; lastT = performance.now();
      try { sky.setPointerCapture(e.pointerId); } catch (err) {}
    });
    sky.addEventListener("pointermove", e => {
      if (!orbitDragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
      const dRot = dx * 0.011;
      orbitRot += dRot;
      orbitVel = dRot * (16 / dt);
      orbitLayout();
    });
    const endDrag = () => { orbitDragging = false; };
    sky.addEventListener("pointerup", endDrag);
    sky.addEventListener("pointercancel", endDrag);
    window.addEventListener("resize", orbitLayout);
    requestAnimationFrame(orbitLoop);
  }
  // رفرش با پایین کشیدن از بالای صفحه (چون چیدمان قفل است، رفرش مرورگر کار نمی‌کند)
  (function pullRefresh() {
    let startY = null;
    document.addEventListener("pointerdown", e => {
      if (e.clientY < window.innerHeight * 0.34 && !e.target.closest(".bubble-sheet")) startY = e.clientY;
    }, true);
    document.addEventListener("pointermove", e => {
      if (startY === null) return;
      if (e.clientY - startY > 90) { startY = null; location.reload(); }
    }, true);
    document.addEventListener("pointerup", () => { startY = null; }, true);
  })();
  function tap(id) {
    if (Math.abs(orbitVel) > 0.01) return;
    const el = orbitSky && orbitSky.querySelector('[data-bubble="' + id + '"]');
    const depth = el ? parseFloat(el.dataset.depth || "1") : 1;
    if (depth < 0.82) {
      const n = orbitPanels.length || 10;
      const i = orbitPanels.findIndex(p => p.id === id);
      const step = (2 * Math.PI) / n;
      let target = -i * step;
      while (target - orbitRot > Math.PI) target -= 2 * Math.PI;
      while (target - orbitRot < -Math.PI) target += 2 * Math.PI;
      orbitTarget = target;
      return;
    }
    open(id);
  }

  // حرکت ملایم حباب‌ها با کج شدن گوشی
  function initTilt(sky) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    function onOrient(e) {
      if (e.gamma === null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 28));
      ty = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 28));
    }
    function attach() { window.addEventListener("deviceorientation", onOrient, true); }
    if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      document.addEventListener("pointerdown", async function once() {
        document.removeEventListener("pointerdown", once);
        try { if (await DeviceOrientationEvent.requestPermission() === "granted") attach(); } catch (e) {}
      });
    } else attach();
    (function loop() {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      sky.style.setProperty("--tilt-x", (cx * 6).toFixed(2) + "px");
      sky.style.setProperty("--tilt-y", (cy * 5).toFixed(2) + "px");
      requestAnimationFrame(loop);
    })();
  }

  function renderDock() {
    const dock = document.getElementById("sheetDock");
    if (!dock || dock.dataset.rendered) return;
    dock.dataset.rendered = "1";
    dock.innerHTML = PANELS.map(b =>
      `<button type="button" class="dock-bubble" data-dock="${b.id}" aria-label="${b.label}"
        onclick="window.BubbleHome.tap('${b.id}')">
        <span class="dock-icon" id="dockIcon-${b.id}">${b.icon}</span>
        <span class="dock-label">${b.label}</span>
      </button>`).join("") +
      LINKS.filter(b => b.id !== "settings").map(b =>
      `<button type="button" class="dock-bubble" aria-label="${b.label}" onclick="location.href='${b.href}'">
        <span class="dock-icon">${b.icon}</span><span class="dock-label">${b.label}</span>
      </button>`).join("");
  }

  // ---------- پنل کشویی ----------
  function open(id) {
    const sheet = document.getElementById("bubbleSheet");
    const backdrop = document.getElementById("sheetBackdrop");
    if (!sheet) return;
    document.querySelectorAll(".sheet-panel").forEach(p => {
      p.classList.toggle("active", p.dataset.panel === id);
    });
    document.querySelectorAll("[data-dock]").forEach(d => {
      d.classList.toggle("active", d.dataset.dock === id);
    });
    const body = document.getElementById("sheetBody");
    if (body) body.scrollTop = 0;
    if (openPanelId !== id) {
      try { history.pushState({ panel: id }, ""); } catch (e) {}
    }
    openPanelId = id;
    sheet.classList.add("open");
    sheet.style.transform = "";
    if (backdrop) backdrop.classList.add("show");
    document.body.classList.add("sheet-open");
  }

  function close(fromPop) {
    const sheet = document.getElementById("bubbleSheet");
    const backdrop = document.getElementById("sheetBackdrop");
    if (!sheet || !openPanelId) return;
    openPanelId = null;
    sheet.classList.remove("open");
    sheet.style.transform = "";
    if (backdrop) backdrop.classList.remove("show");
    document.body.classList.remove("sheet-open");
    if (!fromPop && history.state && history.state.panel) {
      try { history.back(); } catch (e) {}
    }
  }

  window.addEventListener("popstate", () => close(true));
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") close(); });

  function bindSheetDrag() {
    const handle = document.getElementById("sheetHandle");
    const sheet = document.getElementById("bubbleSheet");
    if (!handle || !sheet || handle.dataset.bound) return;
    handle.dataset.bound = "1";
    let startY = null, dy = 0;
    handle.addEventListener("pointerdown", (ev) => {
      startY = ev.clientY; dy = 0;
      try { handle.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    handle.addEventListener("pointermove", (ev) => {
      if (startY === null) return;
      dy = Math.max(0, ev.clientY - startY);
      sheet.style.transform = "translateY(" + dy + "px)";
    });
    const end = () => {
      if (startY === null) return;
      startY = null;
      if (dy > 110) close();
      else sheet.style.transform = "";
      dy = 0;
    };
    handle.addEventListener("pointerup", end);
    handle.addEventListener("pointercancel", end);
  }

  // ---------- اطلاعات زنده‌ی حباب‌ها ----------
  function setLive(id, html) {
    const el = document.getElementById("bubbleLive-" + id);
    if (el && el.innerHTML !== html) el.innerHTML = html;
  }
  function setIcon(id, html) {
    const el = document.getElementById("bubbleIcon-" + id);
    if (el && el.innerHTML !== html) el.innerHTML = html;
    const dock = document.getElementById("dockIcon-" + id);
    if (dock && dock.innerHTML !== html) dock.innerHTML = html;
  }
  function emphasize(id, on, cls) {
    const el = document.querySelector('[data-bubble="' + id + '"]');
    if (el) el.classList.toggle(cls || "bubble-hot", Boolean(on));
  }

  function mergeChannelsExtra() {
    const extra = document.querySelector('[data-panel="channels-extra"]');
    const target = document.querySelector('[data-panel="channels"]');
    if (extra && target) {
      while (extra.firstChild) target.appendChild(extra.firstChild);
      extra.remove();
    }
  }

  function update() {
    mergeChannelsExtra();
    renderSky();
    renderDock();
    bindSheetDrag();
    const st = window.OLDMAN_STATE;
    if (!st) return;
    const { pls, act, lk } = st;
    const moon = pls && pls[2];

    if (lk) {
      setLive("luck", '<b class="bubble-score">' + lk.total + '٪</b>');
      emphasize("luck", lk.total >= 80);
    }

    const gem = window.__gemPrimary;
    if (gem) {
      setIcon("gems", gemSvg(gem.color));
      setLive("gems", '<b>' + gem.short + '</b>');
    }

    const centers = new Set();
    (act || []).forEach(x => (x.ch.c || []).forEach(c => centers.add(c)));
    setLive("bodygraph", centers.size + " مرکز روشن");

    const moonLock = (act || []).some(x => x.isMoonLock);
    const sorted = window.__sortedAct || act || [];
    const top = sorted[0];
    if (top) {
      const shortName = top.ch.name.replace(/^کانال [۰-۹\-]+ \((.+)\)$/, "$1");
      const endInfo = window.channelEndInfo ? window.channelEndInfo(new Date(), top.ch.id) : null;
      setLive("channels", (moonLock ? "🌙 " : "") + shortName + (endInfo ? " • تا " + endInfo.label.replace(" دیگر", "") : ""));
    } else {
      setLive("channels", "میدان باز 🌕");
    }
    emphasize("channels", moonLock, "bubble-pulse");

    const peak = document.getElementById("goldenHourChip");
    if (peak && peak.textContent && peak.textContent.includes(":")) {
      setLive("weather", peak.textContent.replace("🟢 اوج ۲۴ ساعت: ", "اوج: "));
    }

    let decisions = 0;
    try {
      const raw = localStorage.getItem("oldman_decisions") || localStorage.getItem("decisions");
      if (raw) decisions = (JSON.parse(raw) || []).filter(d => d && d.status !== "archived").length;
    } catch (e) {}
    setLive("advanced", "");
    setLive("lunar", decisions > 0 ? decisions + " تصمیم در جریان" : (moon ? "ماه در دروازه‌ی " + moon.gate : ""));

    const pic = document.getElementById("picologyImgEl");
    if (pic && pic.src) {
      setIcon("picology", '<img class="bubble-thumb" src="' + pic.src + '" alt="" />');
      setLive("picology", "عکس لحظه");
    }

    if (window.EnvModule) {
      const envToday = window.EnvModule.todaySummary();
      setLive("env", envToday ? envToday.icon + " " + envToday.label + " • " + envToday.n + " ثبت امروز" : "حس بدنت را ثبت کن");
    }

    if (window.ConditionModule) {
      const cond = window.ConditionModule.todaySummary();
      setLive("condition", cond.borrowed + " مرکز روشن" + (cond.checked ? " • " + cond.checked + " تشخیص امروز" : ""));
    }

    // ---------- موتور پیام پیرمرد: محلی + هوش مصنوعی ساعتی ----------
    updateSpeech(lk, moon, act, centers, moonLock, decisions);
  }

  const REFLECTOR_WISDOM = [
    "تو آینه‌ای شهریار؛ هرچه امروز در دیگران می‌بینی، نقشه‌ی محیط توست نه حکم تو.",
    "رفلکتور تصمیم را نمی‌گیرد، تصمیم در او رسوب می‌کند؛ عجله دشمن وضوح توست.",
    "شگفتی نشانه‌ی راه درست توست و ناامیدی نشانه‌ی محیط اشتباه؛ به هر دو گوش بده.",
    "تو برای نمونه‌برداری از جهان ساخته شده‌ای، نه برای چسبیدن به یک هویت ثابت.",
    "خط ششم تو از بام زندگی نگاه می‌کند؛ الگوها را می‌بینی که دیگران درگیرشان‌اند.",
    "خلوت برای تو تجمل نیست، نیاز است؛ در تنهایی دوباره خودت می‌شوی.",
    "هیچ مرکزی در تو تعریف نشده، یعنی همه‌ی جهان از تو عبور می‌کند؛ انتخاب محیط، انتخاب سرنوشت است.",
    "ماه ساعت درونی توست؛ هر تصمیم بزرگ را یک چرخه‌ی کامل ماه مزه کن.",
    "ناامیدی امروز شاید فقط خستگی محیط باشد، نه حقیقت زندگی‌ات.",
    "تو داور بی‌طرف میدان انسانی؛ قضاوتت وقتی ارزش دارد که خودت را قاطی بازی نکنی.",
    "رودخانه به دریا نمی‌دود؛ راهش را پیدا می‌کند. تو هم لازم نیست بدوی.",
    "ذهن تو مهمانخانه است، نه خانه؛ هر فکری را راه بده، هیچ‌کدام را صاحب نکن.",
    "وقتی نمی‌دانی چه کار کنی، هیچ کاری نکن؛ پاسخ در سکوت خودش می‌آید.",
    "بدنت پیش از ذهنت می‌داند؛ به اولین حس احترام بگذار.",
    "تو برای همه آینه‌ای، ولی برای خودت فقط در خلوت دیده می‌شوی.",
    "آنچه امروز سنگین است، فردا با ماه دیگری سبک می‌شود؛ حکم نهایی نده.",
    "استاد پیر گفت: آب وقتی گل‌آلود است، نجنبانش؛ خودش زلال می‌شود.",
    "تو موج نیستی، اقیانوسی که موج‌ها از او می‌گذرند.",
    "هر محیطی که واردش می‌شوی، کمی از آن می‌شوی؛ آگاهانه انتخاب کن کجا بنشینی.",
    "شگفتی را تعقیب نکن؛ جایی بنشین که شگفتی خودش سراغت بیاید.",
    "تصمیم خوب برای تو بوی آرامش می‌دهد، نه بوی هیجان.",
    "اگر امروز از خودت راضی نیستی، اول محیط را عوض کن، بعد قضاوت کن.",
    "تو شنونده‌ی قصه‌های همه‌ای؛ گاهی قصه‌ی خودت را هم بشنو.",
    "خط دوم تو گوشه‌نشین است؛ خلوتش را به حساب تنبلی نگذار، آن‌جا کارگاه توست.",
    "جهان از تو عبور می‌کند تا تو را به خودت نشان دهد؛ عبور را تماشا کن.",
    "نه گفتن تو، وقتی از سکوت می‌آید، از هزار بله‌ی دیگران محکم‌تر است.",
    "ماه هر شب شکل عوض می‌کند و هیچ‌وقت از خودش نمی‌پرسد کیست؛ تو هم لازم نیست.",
    "آنچه در تو تعریف نشده، آزادی توست، نه کمبود تو.",
    "وقتی جمع تو را می‌کشد، اول پاهایت را حس کن؛ بدن دروغ نمی‌گوید.",
    "تو برای دیدن الگو ساخته شده‌ای؛ درگیر جزئیات نشو، تصویر بزرگ را ببین.",
    "آرامش تو از نداشتن پاسخ نیست، از عجله نکردن برای پاسخ است.",
    "هر روز یک نمونه از جهان می‌گیری؛ نمونه را با خود جهان اشتباه نگیر.",
    "استاد گفت: چای را وقتی می‌نوشی فقط چای بنوش؛ حضور، خودش عبادت است.",
    "تو جهت خاموش جمعی؛ لازم نیست فریاد بزنی تا راه نشان بدهی.",
    "اگر حس بدنت گفت نه، هزار دلیل ذهن هم بله‌اش نمی‌کند.",
    "ناامیدی را مثل مهمان ببین؛ می‌آید، می‌نشیند، می‌رود. تو خانه‌ای.",
    "در غارت امن باش، ولی در را قفل نکن؛ انتخاب با توست که چه کسی وارد شود.",
    "صدایی که موقع غذا می‌شنوی، نیمی از غذای توست؛ آگاهانه انتخابش کن.",
    "انگیزه‌ات نیاز است؛ اگر از سر گناه حرکت می‌کنی، بایست و نفس بکش.",
    "دیدگاهت بقاست؛ وقتی همه‌چیز ممکن و بی‌خطر به نظر رسید، مکث کن.",
    "تو تجسد فهمی هستی که آرام‌آرام رسوب می‌کند؛ به رسوب فرصت بده.",
    "هرچه کمتر خودت را ثابت کنی، بیشتر خودت می‌شوی.",
    "سکوت تو خالی نیست؛ پر از شنیدن است.",
    "امروز فقط یک کار را با تمام حضور انجام بده؛ همان کافی است.",
    "ماه در تو می‌چرخد و تو در ماه؛ این ریتم را با ساعت دیواری نسنج.",
    "آنکه آینه است، از تصویر نمی‌ترسد؛ تصویر می‌گذرد، آینه می‌ماند.",
    "وقتی محیط درست باشد، تو بدون تلاش می‌درخشی؛ درخشش را زور نزن.",
    "پرسش خوب از پاسخ عجولانه ارزشمندتر است؛ پرسش را نگه دار.",
    "بدنت غار می‌خواهد، ذهنت افق؛ به هر دو به نوبت گوش بده.",
    "تو نمونه‌ی زنده‌ی فهمت می‌شوی، نه با حرف، با بودن.",
    "اگر امروز شگفت‌زده شدی، راه درست است؛ اگر ناامید شدی، محیط را چک کن.",
    "هیچ‌کس مثل تو جهان را نمی‌چشد؛ این چشیدن، کار توست.",
    "در تنهایی دوباره کوک می‌شوی؛ کوک شدن را به تعویق نینداز.",
    "استاد پیر گفت: وقتی باد می‌وزد، بامبو خم می‌شود و نمی‌شکند؛ تو بامبویی.",
    "تصمیمی که یک ماه صبر کرده، دیگر تصمیم نیست؛ حقیقت است.",
    "تو برای قضاوت ساخته نشده‌ای، برای دیدن ساخته شده‌ای؛ دیدن کافی است.",
    "هر آدمی که امروز می‌بینی، یک نمونه است؛ نمونه‌ها را جمع کن، حکم نده.",
    "آب زلال، کف رودخانه را نشان می‌دهد؛ ذهن زلال، حقیقت را.",
    "لازم نیست امروز کسی باشی؛ بودن کافی است.",
    "…"
  ];

  let speechPool = [], speechIdx = 0, speechTimer = null, aiLines = [];
  // حافظه‌ی ضدتکرار: جمله‌ی دیده‌شده تا فردا برنمی‌گردد؛ اگر برگشت، یعنی مهم است
  function seenLines() {
    try {
      const d = JSON.parse(localStorage.getItem("oldman_speech_seen_v1") || "null");
      if (d && d.day === new Date().toDateString()) return d.lines || [];
    } catch (e) {}
    return [];
  }
  function markSeen(line) {
    try {
      const lines = seenLines();
      if (!lines.includes(line)) lines.push(line);
      localStorage.setItem("oldman_speech_seen_v1", JSON.stringify({ day: new Date().toDateString(), lines: lines.slice(-160) }));
    } catch (e) {}
  }

  // آگاهی از مناسبت: پیرمرد می‌داند امشب چه شبی است
  function occasionLines(now) {
    const lines = [];
    const m = now.getMonth() + 1, d = now.getDate(), h = now.getHours();
    if (m === 12 && d === 31 && h >= 17) lines.push(
      "امشب آخرین شب این سال است شهریار؛ سال را مثل چای آخر شب، آرام و بی‌حسرت تمام کن.",
      "سال دارد ورق می‌خورد؛ تو لازم نیست ورق بخوری. آینه همان آینه می‌ماند، تصویرها عوض می‌شوند.");
    if (m === 1 && d === 1) lines.push(
      "سال تازه شروع شده؛ برای رفلکتور، شروع واقعی با ماه تازه است، نه با تقویم. عجله‌ای برای تصمیم‌های امسال نیست.");
    if (m === 5 && d === 3) lines.push(
      "امروز روز تولد توست شهریار؛ روزی که نقشه‌ات کشیده شد. امروز فقط نمونه‌برداری کن و شگفت‌زده شو.");
    if ((m === 3 && d === 20) || (m === 3 && d === 21)) lines.push(
      "نوروز است و زمین دوباره نفس می‌کشد؛ تو هم مثل بهار، بدون زور زدن تازه شو.");
    if (m === 12 && d === 21) lines.push(
      "امشب یلداست، بلندترین شب سال؛ تاریکی بلند است ولی ماندنی نیست. در غارت بنشین و گوش بده.");
    // سن ماه از روی ماه نوی مرجع؛ ماه کامل و ماه نو لحظه‌های خود رفلکتورند
    const age = ((now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % 29.530588853;
    if (age > 13.8 && age < 15.8) lines.push(
      "ماه کامل است؛ ساعت درونی تو به اوج رسیده. امشب تصمیم نگیر، فقط ببین چه چیزی کامل شده.");
    if (age < 1.2 || age > 28.3) lines.push(
      "ماه نو است و چرخه‌ای تازه شروع می‌شود؛ بذر تصمیم‌هایت را همین روزها در سکوت بکار.");
    return lines;
  }

  function buildSpeechPool(lk, moon, act, centers, moonLock, decisions) {
    const hour = new Date().getHours();
    const greet = hour < 5 ? "نیمه‌شب است و تو بیداری؛ ماه هم بیدار است، تنها نیستی."
      : hour < 11 ? "صبحت بخیر شهریار؛ امروز را مثل چای اول صبح، آرام مزه کن."
      : hour < 15 ? "ظهرت بخیر؛ خورشید وسط آسمان است، تو هم وسط خودت بایست."
      : hour < 19 ? "عصرت بخیر؛ نور دارد نرم می‌شود، تو هم نرم شو."
      : "شبت بخیر شهریار؛ روز را رها کن، ماه نگهش می‌دارد.";
    const theme = (window.GATE_THEMES && moon && window.GATE_THEMES[moon.gate]) || "";
    const pool = [greet];
    const band = lk.total >= 80 ? ["امروز رودخانه با تو هم‌جهت است؛ پارو نزن، شناور شو و گام بردار.", "موج کمیابی آمده؛ آنچه مدت‌ها نگه داشتی، امروز رهایش کن."]
      : lk.total >= 65 ? ["باد در بادبان توست؛ با آرامش پیش برو، عجله لازم نیست.", "جریان موافق است؛ کار مهم را امروز، بی‌صدا و بی‌ادعا جلو بینداز."]
      : lk.total >= 45 ? ["روز تعادل و مشاهده است؛ نه شتاب، نه توقف، فقط حضور.", "موج ملایم است؛ ریتم خودت را نگه دار و تماشا کن."]
      : lk.total >= 30 ? ["اصطکاکی در هواست؛ این موج مال تو نیست، بگذار بگذرد.", "امروز ببین و بشنو؛ اقدام را به موج بعدی بسپار."]
      : ["منطقه‌ی سکوت است؛ پاسخ در خلوت می‌آید، نه در شلوغی.", "امروز فقط نمونه‌برداری کن؛ هیچ تصمیم بزرگی از تو خواسته نشده."];
    pool.push(band[0], band[1]);
    occasionLines(new Date()).forEach(l => pool.push(l));
    if (theme) pool.push("رنگ امروز «" + theme + "» است؛ با همین رنگ به آدم‌ها نگاه کن، نه با رنگ دیروز.");
    if (moonLock) pool.push("ماه امروز دستی روی شانه‌ات گذاشته؛ انرژی‌ای در تو بیدار است، آگاهانه زندگی‌اش کن.");
    pool.push(centers.size >= 7
      ? "امروز جهان زیاد از تو عبور می‌کند؛ یادت باشد این انرژی قرضی است، مال تو نیست."
      : centers.size <= 3
        ? "میدان امروز خلوت است؛ صدای خودت را واضح‌تر می‌شنوی، گوش بده."
        : "تعادل خوبی برای نمونه‌برداری داری؛ نه غرق شو، نه کنار بکش.");
    if (decisions > 0) pool.push("تصمیمی در ماه در حال رسوب است؛ تو لازم نیست کاری بکنی، فقط عجله نکن.");
    const gem = window.__gemPrimary;
    if (gem) pool.push("نگین امروز «" + gem.short + "» است؛ اگر داری‌اش، امروز همراهش کن و حسش را ببین.");
    try {
      const env = window.EnvModule && window.EnvModule.todaySummary();
      if (!env) pool.push("هنوز حس بدنت را ثبت نکرده‌ای؛ یک ثبت کوچک، نقشه‌ی محیطت را کامل‌تر می‌کند.");
      else pool.push("امروز حس بدنت را خوانده‌ای؛ رفلکتوری که خودش را می‌خواند، گم نمی‌شود.");
    } catch (e) {}

    // گزارش حباب‌ها به پیرمرد: هر بخش خلاصه‌اش را به پیام‌ها می‌دهد
    try {
      const r = window.ResonanceModule && window.ResonanceModule.compute();
      if (r) {
        if (r.dims.surprise >= 70) pool.push("احتمال شگفتی امروز بالاست؛ چشم‌هایت را باز نگه دار، نشانه نزدیک است.");
        if (r.dims.clarity >= 70) pool.push("وضوحت امروز بالاست؛ الگوهایی را می‌بینی که دیگران نمی‌بینند.");
        if (r.dims.friction >= 65) pool.push("اصطکاک در هواست؛ امروز فشار نیاور، مشاهده کن.");
        if (r.best && r.best.h <= 3) pool.push("پنجره‌ی اوجت نزدیک است؛ آماده باش، موج دارد می‌رسد.");
      }
    } catch (e) {}
    try {
      const cond = JSON.parse(localStorage.getItem("oldman_condition_log_v1") || "[]");
      const today = new Date().toDateString();
      const mine = cond.filter(e => new Date(e.ts).toDateString() === today && e.verdict === "conditioned");
      if (mine.length) pool.push("امروز صدای شرطی‌سازی را شناختی؛ همین شناختن، نیمی از رهایی است.");
    } catch (e) {}
    // سه جمله‌ی خرد از بانک، چرخشی بر اساس ساعت و روز تا تکراری نشود
    const seed = Math.floor(Date.now() / 3600000);
    for (let k = 0; k < 3; k++) pool.push(REFLECTOR_WISDOM[(seed * 3 + k * 17) % REFLECTOR_WISDOM.length]);
    aiLines.forEach(l => pool.push(l));
    // ضدتکرار روزانه
    const seen = seenLines();
    const fresh = pool.filter(l => !seen.includes(l));
    return fresh.length >= 4 ? fresh : pool;
  }

  function rotateSpeech() {
    const speech = document.getElementById("oldmanSpeech");
    if (!speech || !speechPool.length) return;
    const line = speechPool[speechIdx % speechPool.length];
    speechIdx++;
    if (speech.textContent !== line) {
      speech.classList.add("speech-out");
      setTimeout(() => {
        speech.textContent = line;
        speech.style.fontSize = line.length > 110 ? "0.78em" : line.length > 82 ? "0.88em" : "";
        speech.classList.remove("speech-out");
        markSeen(line);
      }, 320);
    }
  }

  async function fetchAiLines(lk, moon, act, centers) {
    try {
      const cache = JSON.parse(localStorage.getItem("oldman_speech_ai_v2") || "null");
      if (cache && Date.now() - cache.ts < 1800000 && cache.lines && cache.lines.length) {
        aiLines = cache.lines; return;
      }
      if (!window.OldmanAI || !window.OldmanAI.hasKey(window.OldmanAI.getSettings())) return;
      const theme = (window.GATE_THEMES && moon && window.GATE_THEMES[moon.gate]) || "";
      const chans = (act || []).slice(0, 4).map(x => x.ch.name).join("، ");
      const hour = new Date().getHours();
      const seen = seenLines().slice(-24).join(" | ");
      let bubbleReport = "";
      try {
        const r = window.ResonanceModule && window.ResonanceModule.compute();
        if (r) bubbleReport = " گزارش حباب هم‌نوایی: جریان " + r.dims.flow + "، اصطکاک " + r.dims.friction + "، وضوح " + r.dims.clarity + "، شگفتی " + r.dims.surprise + "؛ راهنمایش: " + r.guide;
        const gem = window.__gemPrimary;
        if (gem) bubbleReport += " نگین امروز: " + gem.short + ".";
        const env = window.EnvModule && window.EnvModule.todaySummary();
        if (env) bubbleReport += " حس بدن امروز: " + env.label + ".";
      } catch (e) {}
      const res = await window.OldmanAI.call({
        system: "تو «پیرمرد» هستی؛ استاد پیر تبتی و همدم شخصی شهریار، رفلکتور ۶/۲ با صلیب تجسم، محیط غارها، هضم صدا، حس غالب احساس و انگیزه‌ی نیاز. مثل یک استاد پیر حرف می‌زنی: آرام، تصویری، عمیق، گاهی کوان‌گونه و گاهی با یک سؤال که ذهن را باز می‌کند. داده را به تصویر تبدیل می‌کنی، نه به عدد. هیچ عدد دروازه و کانال و درصد و اصطلاح خشک فنی نمی‌گویی. فارسی روان و صمیمی.",
        prompt: "وضعیت الان شهریار: ساعت " + hour + "، موج روز " + (lk.total >= 65 ? "موافق و روان" : lk.total >= 45 ? "متعادل" : "سنگین و اصطکاکی") +
          "، رنگ ماه «" + theme + "»، میدان " + (centers.size >= 7 ? "شلوغ و پرعبور" : centers.size <= 3 ? "خلوت و آرام" : "متعادل") +
          "، انرژی‌های فعال: " + (chans || "سکوت") +
          " + bubbleReport + ". دقیقاً ۸ جمله‌ی جداگانه بنویس، هر جمله در یک خط، بدون شماره و نشانه و بدون محدودیت کلمه؛ ولی هر جمله باید در حباب گفتگو جا شود، پس خیلی بلندش نکن. ترکیب: دو نظر شخصی و صمیمی از استاد به شاگردش، دو راهنمای عملی برای همین ساعت، یک نکته‌ی رفلکتوری عمیق، یک جمله‌ی شاعرانه‌ی تصویری، یک پرسش کوان‌گونه و یک جمله درباره‌ی بدن و غار و صدا. هیچ‌کدام نباید شبیه این جمله‌های امروز باشد: " + (seen || "—"),
        temperature: 0.95, maxTokens: 900, timeoutMs: 45000
      });
      if (res && res.ok && res.text) {
        const lines = res.text.split("\n").map(x => x.replace(/^[-•\d\.\)\s]+/, "").trim()).filter(x => x.length > 8).slice(0, 8);
        if (lines.length) {
          aiLines = lines;
          localStorage.setItem("oldman_speech_ai_v2", JSON.stringify({ ts: Date.now(), lines }));
        }
      }
    } catch (e) {}
  }

  function updateSpeech(lk, moon, act, centers, moonLock, decisions) {
    if (!lk || !moon) return;
    speechPool = buildSpeechPool(lk, moon, act, centers, moonLock, decisions);
    if (!speechTimer) {
      rotateSpeech();
      speechTimer = setInterval(rotateSpeech, ((window.OldmanPrefs ? window.OldmanPrefs().speechSec : 20) || 20) * 1000);
      const refreshAi = () => (window.OldmanPrefs && window.OldmanPrefs().speechAi === false ? Promise.resolve() : fetchAiLines(lk, moon, act, centers)).then(() => {
        speechPool = buildSpeechPool(lk, moon, act, centers, moonLock, decisions);
      });
      refreshAi();
      setInterval(refreshAi, 600000);
    }
  }

  setTimeout(update, 250);
  window.addEventListener("DOMContentLoaded", () => setTimeout(update, 250));

  return { open, close, tap, update };
})();
