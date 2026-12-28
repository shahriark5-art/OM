// =========================================================================
// MODULE: ENVIRONMENT TRACKER (env.js) — محیط‌سنج رفلکتور
// رفلکتور نمونه‌بردار محیط است؛ این ماژول مکان، آدم‌ها و حس بدن را ثبت
// می‌کند و بعد از چند هفته نشان می‌دهد کدام محیط او را شارژ و کدام
// تخلیه می‌کند. نشانه‌ی راه درست «شگفتی» و راه غلط «ناامیدی» است.
// =========================================================================
window.EnvModule = (function () {
  const KEY = "oldman_env_log_v1";
  const PLACES = ["🏠 خانه", "🏢 محل کار", "🌳 طبیعت", "☕ کافه و رستوران", "🎉 مهمانی و جمع", "🏙️ شهر و خیابان", "🧳 سفر", "🕯️ خلوت"];
  const PEOPLE = ["🧍 تنها", "👨‍👩‍👧 خانواده", "🧑‍🤝‍🧑 دوستان", "💼 همکاران", "👥 غریبه‌ها", "💛 یک نفر خاص"];
  const FEELINGS = [
    { v: -2, icon: "😖", label: "تخلیه‌شده" },
    { v: -1, icon: "😐", label: "سنگین" },
    { v: 0, icon: "😌", label: "خنثی" },
    { v: 1, icon: "🙂", label: "سبک" },
    { v: 2, icon: "✨", label: "شارژشده" }
  ];

  let draft = { places: [], people: [], feeling: null, signal: "" };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(-400))); } catch (e) {}
  }
  function esc(s) {
    return window.OldmanAI ? window.OldmanAI.escapeHtml(s) : String(s || "");
  }
  function todayKey(d) {
    const x = d || new Date();
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  }

  // ---------- تحلیل الگوها ----------
  function summarize(list) {
    const byTag = {};
    const add = (tag, feeling) => {
      if (!byTag[tag]) byTag[tag] = { tag, n: 0, sum: 0 };
      byTag[tag].n++; byTag[tag].sum += feeling;
    };
    list.forEach(e => {
      (e.places || []).forEach(p => add(p, e.feeling));
      (e.people || []).forEach(p => add(p, e.feeling));
      if (e.person) add("💛 " + e.person, e.feeling);
    });
    const tags = Object.values(byTag)
      .map(t => ({ tag: t.tag, n: t.n, avg: t.sum / t.n }))
      .filter(t => t.n >= 2)
      .sort((a, b) => b.avg - a.avg);
    const days = {};
    list.forEach(e => {
      if (!days[e.date]) days[e.date] = { date: e.date, n: 0, sum: 0 };
      days[e.date].n++; days[e.date].sum += e.feeling;
    });
    const last14 = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const k = todayKey(d);
      const day = days[k];
      last14.push({ date: k, avg: day ? day.sum / day.n : null, n: day ? day.n : 0 });
    }
    const surprises = list.filter(e => e.signal === "surprise").length;
    const disappointments = list.filter(e => e.signal === "disappointment").length;
    return { tags, last14, surprises, disappointments, total: list.length };
  }

  function chipHtml(kind, label) {
    const active = draft[kind].includes(label) ? " active" : "";
    return '<button type="button" class="env-chip' + active + '" onclick="window.EnvModule.toggle(\'' + kind + '\',\'' + label + '\')">' + label + "</button>";
  }

  function render() {
    const mount = document.getElementById("envMount");
    if (!mount) return;
    const list = load();
    const today = list.filter(e => e.date === todayKey());
    const sum = summarize(list);
    const best = sum.tags[0];
    const worst = sum.tags.length > 1 ? sum.tags[sum.tags.length - 1] : null;

    const bars = sum.last14.map(d => {
      const h = d.avg === null ? 4 : 12 + ((d.avg + 2) / 4) * 44;
      const color = d.avg === null ? "rgba(255,255,255,0.12)"
        : d.avg >= 0.5 ? "#34d399" : d.avg <= -0.5 ? "#fb7185" : "#f5c56b";
      return '<div class="env-bar-wrap" title="' + d.date + '"><div class="env-bar" style="height:' + h + "px;background:" + color + '"></div></div>';
    }).join("");

    const recent = list.slice(-5).reverse().map(e => {
      const f = FEELINGS.find(x => x.v === e.feeling) || FEELINGS[2];
      const sig = e.signal === "surprise" ? " ✨ شگفتی" : e.signal === "disappointment" ? " 🌧️ ناامیدی" : "";
      return '<div class="env-entry">' + f.icon + " " + esc((e.places || []).join("، ")) +
        (e.people && e.people.length ? " • " + esc(e.people.join("، ")) : "") +
        (e.person ? " • " + esc(e.person) : "") + sig +
        (e.note ? '<div class="env-entry-note">' + esc(e.note) + "</div>" : "") +
        '<span class="env-entry-date">' + esc(e.date) + "</span></div>";
    }).join("");

    mount.innerHTML =
      '<div class="card env-card">' +
        '<div class="c-head"><span class="c-title">🌿 محیط‌سنج رفلکتور</span>' +
        '<span class="env-count">' + (today.length ? "امروز " + today.length + " ثبت" : "امروز هنوز ثبتی نیست") + "</span></div>" +
        '<div class="env-hint">تو نمونه‌بردار محیطی؛ هرجا رفتی و با هرکس بودی، حس بدنت را ثبت کن. بعد از چند هفته نقشه‌ی محیط‌های شارژکننده و تخلیه‌کننده‌ات ساخته می‌شود.</div>' +

        '<div class="env-label">کجا بودی؟</div><div class="env-chips">' + PLACES.map(p => chipHtml("places", p)).join("") + "</div>" +
        '<div class="env-label">با کیا بودی؟</div><div class="env-chips">' + PEOPLE.map(p => chipHtml("people", p)).join("") + "</div>" +
        '<input id="envPersonInp" class="env-input" type="text" placeholder="نام آن یک نفر خاص (اختیاری)" />' +

        '<div class="env-label">حس بدنت الان چطور است؟</div><div class="env-feelings">' +
          FEELINGS.map(f =>
            '<button type="button" class="env-feeling' + (draft.feeling === f.v ? " active" : "") +
            '" onclick="window.EnvModule.setFeeling(' + f.v + ')"><span>' + f.icon + "</span><small>" + f.label + "</small></button>"
          ).join("") +
        "</div>" +

        '<div class="env-label">نشانه‌ی امروز چه بود؟</div><div class="env-chips">' +
          '<button type="button" class="env-chip' + (draft.signal === "surprise" ? " active" : "") + '" onclick="window.EnvModule.setSignal(\'surprise\')">✨ شگفتی</button>' +
          '<button type="button" class="env-chip' + (draft.signal === "disappointment" ? " active" : "") + '" onclick="window.EnvModule.setSignal(\'disappointment\')">🌧️ ناامیدی</button>' +
          '<button type="button" class="env-chip' + (draft.signal === "" ? " active" : "") + '" onclick="window.EnvModule.setSignal(\'\')">هیچ‌کدام</button>' +
        "</div>" +
        '<input id="envNoteInp" class="env-input" type="text" placeholder="یک خط یادداشت (اختیاری)" />' +
        '<button type="button" class="env-save-btn" onclick="window.EnvModule.submit()">ثبت این محیط 🌿</button>' +
        '<div id="envMsg" class="env-msg"></div>' +

        (sum.total >= 3
          ? '<div class="env-insights">' +
              '<div class="env-label">نقشه‌ی محیط تو (' + sum.total + " ثبت)</div>" +
              '<div class="env-bars">' + bars + "</div>" +
              '<div class="env-bars-cap">۱۴ روز گذشته؛ سبز یعنی روز شارژ، قرمز یعنی روز تخلیه</div>' +
              (best ? '<div class="env-insight good">🌞 شارژکننده‌ترین: <b>' + esc(best.tag) + "</b> (میانگین حس " + best.avg.toFixed(1) + " از " + best.n + " ثبت)</div>" : "") +
              (worst && worst.avg < 0 ? '<div class="env-insight bad">🌑 تخلیه‌کننده‌ترین: <b>' + esc(worst.tag) + "</b> (میانگین حس " + worst.avg.toFixed(1) + " از " + worst.n + " ثبت)</div>" : "") +
              '<div class="env-insight">✨ شگفتی‌ها: ' + sum.surprises + " • 🌧️ ناامیدی‌ها: " + sum.disappointments + "</div>" +
              '<button type="button" class="env-ai-btn" onclick="window.EnvModule.askOldman()">🧙‍♂️ پیرمرد، نقشه‌ی محیطم را بخوان</button>' +
              '<div id="envAiOut" class="env-ai-out"></div>' +
            "</div>"
          : '<div class="env-hint">بعد از ۳ ثبت، نقشه‌ی محیط و تحلیل پیرمرد اینجا فعال می‌شود.</div>') +

        (recent ? '<div class="env-label">آخرین ثبت‌ها</div>' + recent : "") +
      "</div>";
  }

  function toggle(kind, label) {
    const arr = draft[kind];
    const i = arr.indexOf(label);
    if (i >= 0) arr.splice(i, 1); else arr.push(label);
    render();
  }
  function setFeeling(v) { draft.feeling = v; render(); }
  function setSignal(s) { draft.signal = s; render(); }

  function submit() {
    const msg = document.getElementById("envMsg");
    if (!draft.places.length && !draft.people.length) {
      if (msg) msg.textContent = "اول بگو کجا بودی یا با کیا بودی.";
      return;
    }
    if (draft.feeling === null) {
      if (msg) msg.textContent = "حس بدنت را هم انتخاب کن؛ همان مهم‌ترین داده است.";
      return;
    }
    const personEl = document.getElementById("envPersonInp");
    const noteEl = document.getElementById("envNoteInp");
    const st = window.OLDMAN_STATE || {};
    const moon = st.pls && st.pls[2];
    const list = load();
    list.push({
      date: todayKey(),
      ts: Date.now(),
      places: draft.places.slice(),
      people: draft.people.slice(),
      person: personEl ? personEl.value.trim() : "",
      feeling: draft.feeling,
      signal: draft.signal,
      note: noteEl ? noteEl.value.trim() : "",
      moonGate: moon ? moon.gate : null,
      luck: st.lk ? st.lk.total : null
    });
    save(list);
    draft = { places: [], people: [], feeling: null, signal: "" };
    render();
    const m2 = document.getElementById("envMsg");
    if (m2) m2.textContent = "ثبت شد 🌿 بدنت دارد نقشه‌اش را می‌کشد.";
    if (window.BubbleHome) window.BubbleHome.update();
  }

  async function askOldman() {
    const out = document.getElementById("envAiOut");
    if (!out || !window.OldmanAI) return;
    const list = load();
    if (list.length < 3) { out.textContent = "هنوز داده کم است؛ چند ثبت دیگر لازم است."; return; }
    out.textContent = "پیرمرد دارد نقشه‌ی محیطت را می‌خواند…";
    const lines = list.slice(-40).map(e =>
      e.date + " | مکان: " + (e.places || []).join("،") + " | آدم‌ها: " + (e.people || []).join("،") +
      (e.person ? " (" + e.person + ")" : "") + " | حس بدن: " + e.feeling + " از -۲ تا +۲" +
      (e.signal ? " | نشانه: " + (e.signal === "surprise" ? "شگفتی" : "ناامیدی") : "") +
      (e.moonGate ? " | دروازه ماه: " + e.moonGate : "") +
      (e.note ? " | یادداشت: " + e.note : "")
    ).join("\n");
    const res = await window.OldmanAI.call({
      system: "تو «پیرمرد» هستی؛ راهنمای گرم و حکیم شهریار، رفلکتور ۶/۲ در هیومن دیزاین. فارسی روان و صمیمی بنویس، بدون اصطلاحات خشک فنی.",
      prompt: "این ثبت‌های محیط‌سنج شهریار است؛ هر ردیف یک محیط، آدم‌هایش و حس بدنش بعد از آن:\n" + lines +
        "\n\nبه‌عنوان پیرمرد بگو: ۱) کدام محیط و آدم‌ها او را شارژ و کدام تخلیه می‌کنند؟ ۲) الگوی شگفتی و ناامیدی‌اش چیست؟ ۳) برای هفته‌ی آینده محیطش را چطور بچیند؟ کوتاه، عملی و دلگرم‌کننده بنویس.",
      temperature: 0.85, maxTokens: 1600, title: "OLDMAN Env"
    });
    out.textContent = res.ok ? res.text : ("خطا: " + res.error);
  }

  function todaySummary() {
    const list = load().filter(e => e.date === todayKey());
    if (!list.length) return null;
    const avg = list.reduce((s, e) => s + e.feeling, 0) / list.length;
    const f = FEELINGS.reduce((best, x) => Math.abs(x.v - avg) < Math.abs(best.v - avg) ? x : best, FEELINGS[2]);
    return { n: list.length, avg, icon: f.icon, label: f.label };
  }

  return { render, toggle, setFeeling, setSignal, submit, askOldman, todaySummary, _summarize: summarize, _load: load };
})();
