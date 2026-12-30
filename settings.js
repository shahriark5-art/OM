// مرکز تنظیمات پیرمرد — همه‌ی تنظیمات برنامه در یک جا
window.SettingsModule = (function () {
  const BUBBLES = [
    ["luck","🧭 آمپر شانس"],["gems","💎 نگین امروز"],["bodygraph","🪐 بادی‌گراف"],
    ["channels","🔗 کانال‌ها"],["weather","🌦️ رادار موج"],["lunar","🌕 قطب‌نما"],
    ["env","🌿 محیط‌سنج"],["condition","🪞 شرطی‌سازی"],["advanced","🧬 لایه‌های عمیق"],["picology","🖼️ پیکولوژی"]
  ];
  const DATA_SECTIONS = [
    ["محیط‌سنج",["oldman_env_log_v1"]],
    ["قطب‌نما و تصمیم‌ها",["oldman_lunar_decisions_v1","oldman_lunar_decisions"]],
    ["شرطی‌سازی",["oldman_condition_log_v1"]],
    ["حس نگین‌ها",["oldman_gem_feel_v1"]],
    ["حس کانال‌ها",["oldman_channel_log_v1"]],
    ["جمله‌های هوش مصنوعی قاب",["oldman_speech_ai_v1"]]
  ];
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

  function prefs() {
    return Object.assign({
      bubbleHidden: {}, bubbleScale: 1, tilt: true, speechSec: 10, speechAi: true,
      speechFont: 1, musicOn: false, musicVol: 0.5, redDefault: false, wakeLock: true
    }, get("oldman_prefs_v1", {}));
  }
  function savePrefs(p) { set("oldman_prefs_v1", p); }
  window.OldmanPrefs = prefs;

  function row(label, control, hint) {
    return '<div class="set-row"><div class="set-row-txt"><div>' + label + '</div>' +
      (hint ? '<div class="set-hint">' + hint + '</div>' : '') + '</div>' + control + '</div>';
  }
  function toggle(id, on) {
    return '<button class="set-toggle' + (on ? ' on' : '') + '" data-toggle="' + id + '" aria-pressed="' + on + '"><span></span></button>';
  }
  function section(icon, title, body, open) {
    return '<details class="set-sec"' + (open ? ' open' : '') + '><summary>' + icon + ' ' + title + '</summary><div class="set-body">' + body + '</div></details>';
  }

  function render() {
    const mount = document.getElementById("settingsMount");
    if (!mount) return;
    const p = prefs();
    const ai = window.OldmanAI ? window.OldmanAI.getSettings() : {};
    const pin = localStorage.getItem("oldman_pin_v1") || "";

    const aiBody =
      row("موتور هوش مصنوعی", '<select id="setProv" class="set-inp">' +
        ["gemini|Google Gemini","openrouter|OpenRouter","pollinations|Pollinations (رایگان، بدون کلید)"]
        .map(o => { const [v,l]=o.split("|"); return '<option value="'+v+'"'+(ai.provider===v?" selected":"")+'>'+l+'</option>'; }).join("") + '</select>',
        "Pollinations فقط وقتی خودت انتخابش کنی فعال می‌شود") +
      row("مدل Gemini", '<input id="setGemModel" class="set-inp" value="' + esc(ai.geminiModel || "") + '">') +
      row("کلید Gemini", '<input id="setGemKey" type="password" class="set-inp" value="' + esc(ai.geminiKey || "") + '" autocomplete="off">') +
      row("مدل OpenRouter", '<input id="setOrModel" class="set-inp" value="' + esc(ai.openRouterModel || "") + '">') +
      row("کلید OpenRouter", '<input id="setOrKey" type="password" class="set-inp" value="' + esc(ai.openRouterKey || "") + '" autocomplete="off">') +
      row("جمله‌های هوش مصنوعی در قاب بالا", toggle("speechAi", p.speechAi), "ساعتی یک بار، پنج جمله‌ی تازه") +
      '<button class="s-btn" id="setAiSave">ذخیره‌ی هوش مصنوعی</button> <span id="setAiMsg" class="set-hint"></span>';

    const bubBody =
      BUBBLES.map(([id, label]) => row(label, toggle("bub:" + id, !p.bubbleHidden[id]))).join("") +
      row("اندازه‌ی حباب‌ها", '<select id="setBubbleScale" class="set-inp">' +
        [[0.85,"کوچک"],[1,"متوسط"],[1.12,"بزرگ"]].map(([v,l]) =>
          '<option value="'+v+'"'+(p.bubbleScale===v?" selected":"")+'>'+l+'</option>').join("") + '</select>') +
      row("حرکت با شیب گوشی", toggle("tilt", p.tilt)) +
      row("سرعت چرخش پیام قاب", '<select id="setSpeechSec" class="set-inp">' +
        [5,10,20,30].map(v => '<option value="'+v+'"'+(p.speechSec===v?" selected":"")+'>هر '+v+' ثانیه</option>').join("") + '</select>') +
      '<div class="set-hint">تغییر حباب‌ها با بستن و باز کردن برنامه اعمال می‌شود.</div>';

    const secBody =
      row("قفل برنامه با رمز", toggle("pinOn", !!pin), "هنگام باز شدن برنامه رمز چهاررقمی می‌خواهد") +
      (pin ? row("رمز فعلی", '<input id="setPin" class="set-inp" inputmode="numeric" maxlength="4" value="' + esc(pin) + '">') : "") +
      '<div class="set-hint" style="margin:8px 0">کلیدها و داده‌ها فقط روی همین گوشی ذخیره می‌شوند و جایی فرستاده نمی‌شوند.</div>' +
      DATA_SECTIONS.map(([label, keys], i) =>
        row("پاک کردن " + label, '<button class="set-danger" data-clear="' + i + '">پاک کن</button>')).join("");

    const musicBody =
      row("موسیقی محیطی", toggle("musicOn", p.musicOn), "به‌زودی؛ منویش آماده است، انتخاب قطعه‌ها بعداً با هم") +
      row("صدای موسیقی", '<input id="setMusicVol" type="range" min="0" max="1" step="0.05" value="' + p.musicVol + '" class="set-range">');

    const dataBody =
      '<div class="set-hint" style="margin-bottom:8px">از همه‌ی داده‌ها و تنظیماتت یک فایل پشتیبان بگیر؛ اگر گوشی عوض شد، همین‌جا برگردانش.</div>' +
      '<button class="s-btn" id="setExport">⬇️ گرفتن پشتیبان</button> ' +
      '<label class="s-btn" style="display:inline-block;cursor:pointer">⬆️ برگرداندن پشتیبان<input id="setImport" type="file" accept=".json" hidden></label>' +
      ' <span id="setDataMsg" class="set-hint"></span>';

    const dispBody =
      row("اندازه‌ی متن پیام قاب", '<select id="setSpeechFont" class="set-inp">' +
        [[0.9,"کوچک"],[1,"متوسط"],[1.15,"بزرگ"]].map(([v,l]) =>
          '<option value="'+v+'"'+(p.speechFont===v?" selected":"")+'>'+l+'</option>').join("") + '</select>') +
      row("حالت شب قرمز تلسکوپ به‌صورت پیش‌فرض", toggle("redDefault", p.redDefault)) +
      row("روشن ماندن صفحه در تلسکوپ", toggle("wakeLock", p.wakeLock));

    const aboutBody =
      '<p>🧙‍♂️ <b>پیرمرد | OLDMAN</b> — برنامه‌ی شخصی شهریار، رفلکتور ۶/۲</p>' +
      '<p class="set-hint">تولد: ۱۳ اردیبهشت ۱۳۶۲، ساعت ۲۰:۳۰، تهران<br>' +
      'صلیب تجسم ۱ (دروازه‌های ۲۴/۴۴ و ۱۳/۷) • هضم صدا • حس غالب: احساس • محیط: غارها<br>' +
      'نسخه‌ی تنظیمات: ۱٫۰ — ساخته‌شده با شهیرا 🌙</p>';

    mount.innerHTML = '<div class="set-head">⚙️ مرکز تنظیمات پیرمرد</div>' +
      section("🤖","هوش مصنوعی", aiBody, true) +
      section("🫧","حباب‌ها", bubBody) +
      section("🔒","امنیت", secBody) +
      section("🎵","موسیقی", musicBody) +
      section("💾","داده‌ها و پشتیبان", dataBody) +
      section("🎨","نمایش", dispBody) +
      section("🧙","درباره‌ی پیرمرد", aboutBody);

    mount.querySelectorAll("[data-toggle]").forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.toggle, p2 = prefs();
        if (id.startsWith("bub:")) {
          const bid = id.slice(4);
          p2.bubbleHidden[bid] = !p2.bubbleHidden[bid];
          if (!p2.bubbleHidden[bid]) delete p2.bubbleHidden[bid];
        } else if (id === "pinOn") {
          if (localStorage.getItem("oldman_pin_v1")) localStorage.removeItem("oldman_pin_v1");
          else localStorage.setItem("oldman_pin_v1", "1234");
        } else p2[id] = !p2[id];
        savePrefs(p2); render();
      };
    });
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.onchange = () => fn(el); };
    bind("setBubbleScale", el => { const p2 = prefs(); p2.bubbleScale = parseFloat(el.value); savePrefs(p2); });
    bind("setSpeechSec", el => { const p2 = prefs(); p2.speechSec = parseInt(el.value, 10); savePrefs(p2); });
    bind("setSpeechFont", el => { const p2 = prefs(); p2.speechFont = parseFloat(el.value); savePrefs(p2); applySpeechFont(); });
    bind("setMusicVol", el => { const p2 = prefs(); p2.musicVol = parseFloat(el.value); savePrefs(p2); });
    bind("setPin", el => { if (/^\d{4}$/.test(el.value)) localStorage.setItem("oldman_pin_v1", el.value); });

    const aiSave = document.getElementById("setAiSave");
    if (aiSave) aiSave.onclick = () => {
      window.OldmanAI.saveSettings({
        provider: document.getElementById("setProv").value,
        geminiModel: document.getElementById("setGemModel").value,
        geminiKey: document.getElementById("setGemKey").value,
        openRouterModel: document.getElementById("setOrModel").value,
        openRouterKey: document.getElementById("setOrKey").value
      });
      document.getElementById("setAiMsg").textContent = "ذخیره شد ✓ " + window.OldmanAI.describe();
    };
    mount.querySelectorAll("[data-clear]").forEach(btn => {
      btn.onclick = () => {
        const [label, keys] = DATA_SECTIONS[parseInt(btn.dataset.clear, 10)];
        if (!confirm("داده‌های «" + label + "» پاک شود؟")) return;
        keys.forEach(k => localStorage.removeItem(k));
        btn.textContent = "پاک شد ✓";
      };
    });
    const exp = document.getElementById("setExport");
    if (exp) exp.onclick = () => {
      const data = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("oldman_")) data[k] = localStorage.getItem(k);
      }
      const blob = new Blob([JSON.stringify({ app: "OLDMAN", exportedAt: new Date().toISOString(), data }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "oldman-backup.json";
      a.click();
      URL.revokeObjectURL(a.href);
    };
    const imp = document.getElementById("setImport");
    if (imp) imp.onchange = () => {
      const f = imp.files[0]; if (!f) return;
      f.text().then(txt => {
        const parsed = JSON.parse(txt);
        const data = parsed.data || {};
        Object.keys(data).forEach(k => { if (k.startsWith("oldman_")) localStorage.setItem(k, data[k]); });
        document.getElementById("setDataMsg").textContent = "برگردانده شد ✓ برنامه را ببند و باز کن.";
      }).catch(() => { document.getElementById("setDataMsg").textContent = "فایل خوانده نشد."; });
    };
  }

  function applySpeechFont() {
    const el = document.getElementById("oldmanSpeech");
    if (el) el.style.fontSize = (0.92 * prefs().speechFont) + "rem";
  }

  function pinGate() {
    const pin = localStorage.getItem("oldman_pin_v1");
    if (!pin || sessionStorage.getItem("oldman_unlocked")) return;
    const ov = document.createElement("div");
    ov.className = "pin-gate";
    ov.innerHTML = '<div class="pin-box"><div style="font-size:2rem">🧙‍♂️</div><div>رمز پیرمرد را بزن</div>' +
      '<input id="pinInp" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></div>';
    document.body.appendChild(ov);
    const inp = ov.querySelector("#pinInp");
    inp.focus();
    inp.oninput = () => {
      if (inp.value === pin) { sessionStorage.setItem("oldman_unlocked", "1"); ov.remove(); }
      else if (inp.value.length === 4) { inp.value = ""; inp.placeholder = "دوباره"; }
    };
  }

  document.addEventListener("DOMContentLoaded", () => { render(); applySpeechFont(); pinGate(); });
  setTimeout(render, 400);
  return { render, prefs };
})();
