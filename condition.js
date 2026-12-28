// =========================================================================
// MODULE: DECONDITIONING ALERTS (condition.js) — هشدار شرطی‌سازی
// هر نه مرکز شهریار باز است؛ هر مرکز باز یک «سؤال تشخیصی» دارد که صدای
// شرطی‌سازی (نا-خود) را از صدای واقعی او جدا می‌کند. مرکزهایی که امروز
// با ترانزیت روشن شده‌اند، انرژی قرضی دارند و هشدارشان پررنگ‌تر است.
// =========================================================================
window.ConditionModule = (function () {
  const KEY = "oldman_condition_log_v1";

  const CENTERS = {
    head:   { icon: "👑", name: "تاج",        q: "دارم سؤال‌های بقیه را جواب می‌دهم؟", hint: "فشار ذهنی برای فهمیدن همه‌چیز، مال تو نیست؛ بگذار سؤال خودش وقتش را پیدا کند." },
    ajna:   { icon: "🧠", name: "آجنا",       q: "دارم تلاش می‌کنم همه را قانع کنم که مطمئنم؟", hint: "ذهن باز برای دیدن همه‌ی دیدگاه‌هاست، نه چسبیدن به یکی. قطعیت، تله‌ی این مرکز است." },
    throat: { icon: "🗣️", name: "گلو",        q: "دارم حرف می‌زنم تا دیده و شنیده شوم؟", hint: "قبل از حرف زدن بپرس: دعوت شده‌ام؟ حرفی که از سکوت می‌آید، شنیده می‌شود." },
    g:      { icon: "🧭", name: "هویت (G)",   q: "دارم دنبال عشق و جهت می‌گردم؟ جای درستی هستم؟", hint: "هویت تو ثابت نیست و نباید باشد؛ مکان و آدم درست، جهت را خودش می‌آورد." },
    heart:  { icon: "❤️", name: "قلب و اراده", q: "دارم ارزشم را ثابت می‌کنم؟", hint: "ارزش تو نیاز به اثبات ندارد. قول‌هایی که برای اثبات می‌دهی، گران تمام می‌شوند." },
    spleen: { icon: "🛡️", name: "طحال",       q: "به چیزی چسبیده‌ام که برایم خوب نیست؟", hint: "شهود بدنی‌ات لحظه‌ای و آرام است؛ ترسِ چسبیدن، صدای شرطی‌سازی است." },
    solar:  { icon: "🌊", name: "شبکه خورشیدی", q: "از رویارویی و حقیقت فرار می‌کنم؟ این موج مال من است؟", hint: "موج احساسات بقیه را بزرگ‌تر از خودشان حس می‌کنی؛ تصمیم را به بعد از موج بسپار." },
    sacral: { icon: "🔥", name: "ساکرال",     q: "می‌دانم کی کافی است؟", hint: "انرژی کاری بقیه را قرض می‌گیری و دیرتر از همه خسته می‌شوی؛ قبل از خستگی کامل بایست." },
    root:   { icon: "🌱", name: "ریشه",       q: "عجله دارم تا از فشار خلاص شوم؟", hint: "فشار محیط را به عجله تبدیل نکن؛ کارها با ریتم ماه تو انجام می‌شوند، نه با شتاب." }
  };
  const ORDER = ["head", "ajna", "throat", "g", "heart", "spleen", "solar", "sacral", "root"];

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
  function todayKey() {
    const x = new Date();
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
  }

  // مرکزهایی که امروز با ترانزیت روشن‌اند = انرژی قرضی، هشدار پررنگ
  function borrowedCenters() {
    const st = window.OLDMAN_STATE;
    const set = new Set();
    if (st && st.act) st.act.forEach(x => (x.ch.c || []).forEach(c => set.add(c)));
    return set;
  }

  function stats(list) {
    const by = {};
    list.forEach(e => {
      if (!by[e.center]) by[e.center] = { center: e.center, mine: 0, conditioned: 0, unsure: 0 };
      if (e.verdict === "mine") by[e.center].mine++;
      else if (e.verdict === "conditioned") by[e.center].conditioned++;
      else by[e.center].unsure++;
    });
    return Object.values(by).sort((a, b) => b.conditioned - a.conditioned);
  }

  function render() {
    const mount = document.getElementById("conditionMount");
    if (!mount) return;
    const borrowed = borrowedCenters();
    const list = load();
    const today = list.filter(e => e.date === todayKey());
    const st = stats(list);
    const topTrap = st.find(s => s.conditioned >= 2);

    const cards = ORDER.map(id => {
      const c = CENTERS[id];
      const isBorrowed = borrowed.has(id);
      const checkedToday = today.some(e => e.center === id);
      return '<div class="cond-card' + (isBorrowed ? " borrowed" : "") + '">' +
        '<div class="cond-head"><span class="cond-icon">' + c.icon + '</span>' +
        '<b>' + c.name + "</b>" +
        (isBorrowed ? '<span class="cond-badge">⚡ امروز روشن است</span>' : '<span class="cond-badge dim">باز و آرام</span>') +
        (checkedToday ? '<span class="cond-done">✓</span>' : "") +
        "</div>" +
        '<div class="cond-q">«' + c.q + '»</div>' +
        '<div class="cond-hint">' + c.hint + "</div>" +
        '<div class="cond-actions">' +
          '<button type="button" class="cond-btn mine" onclick="window.ConditionModule.check(\'' + id + '\',\'mine\')">🌿 صدای من است</button>' +
          '<button type="button" class="cond-btn cond" onclick="window.ConditionModule.check(\'' + id + '\',\'conditioned\')">🎭 شرطی‌سازی است</button>' +
          '<button type="button" class="cond-btn unsure" onclick="window.ConditionModule.check(\'' + id + '\',\'unsure\')">🤔 نمی‌دانم</button>' +
        "</div></div>";
    }).join("");

    mount.innerHTML =
      '<div class="card cond-wrap">' +
        '<div class="c-head"><span class="c-title">🪞 هشدار شرطی‌سازی</span>' +
        '<span class="env-count">' + borrowed.size + " مرکز امروز روشن</span></div>" +
        '<div class="env-hint">هر نه مرکزت باز است؛ یعنی صدای بقیه را از درون خودت می‌شنوی. مرکزهایی که امروز با ترانزیت روشن‌اند انرژی قرضی دارند و دامشان پررنگ‌تر است. هر وقت صدایی درونت بلند شد، سؤال همان مرکز را از خودت بپرس و تشخیصت را ثبت کن.</div>' +
        (topTrap
          ? '<div class="cond-trap">🎭 پرتکرارترین دام تو تا امروز: <b>' + CENTERS[topTrap.center].icon + " " + CENTERS[topTrap.center].name + "</b> با " + topTrap.conditioned + " بار شرطی‌سازی ثبت‌شده. آنجا بیشتر مکث کن.</div>"
          : "") +
        cards +
        (list.length >= 5
          ? '<button type="button" class="env-ai-btn" onclick="window.ConditionModule.askOldman()">🧙‍♂️ پیرمرد، دام‌های شرطی‌سازی‌ام را نشانم بده</button>' +
            '<div id="condAiOut" class="env-ai-out"></div>'
          : '<div class="env-hint">بعد از ۵ تشخیص، تحلیل پیرمرد از دام‌هایت فعال می‌شود. تا امروز ' + list.length + " تشخیص ثبت شده.</div>") +
      "</div>";
  }

  function check(center, verdict) {
    const list = load();
    const st = window.OLDMAN_STATE || {};
    const moon = st.pls && st.pls[2];
    list.push({
      date: todayKey(), ts: Date.now(), center, verdict,
      borrowed: borrowedCenters().has(center),
      moonGate: moon ? moon.gate : null
    });
    save(list);
    render();
    if (window.BubbleHome) window.BubbleHome.update();
  }

  async function askOldman() {
    const out = document.getElementById("condAiOut");
    if (!out || !window.OldmanAI) return;
    const list = load();
    if (list.length < 5) { out.textContent = "هنوز داده کم است."; return; }
    out.textContent = "پیرمرد دارد آینه را جلوی شرطی‌سازی‌هایت می‌گیرد…";
    const st = stats(list).map(s =>
      CENTERS[s.center].name + ": صدای خودش " + s.mine + " بار، شرطی‌سازی " + s.conditioned + " بار، نامطمئن " + s.unsure + " بار"
    ).join("\n");
    const res = await window.OldmanAI.call({
      system: "تو «پیرمرد» هستی؛ راهنمای گرم و حکیم شهریار، رفلکتور ۶/۲ با هر نه مرکز باز. فارسی روان و صمیمی بنویس، بدون اصطلاحات خشک فنی و بدون قضاوت.",
      prompt: "آمار تشخیص‌های شرطی‌سازی شهریار در مراکز بازش:\n" + st +
        "\n\nبه‌عنوان پیرمرد بگو: ۱) بزرگ‌ترین دام شرطی‌سازی او کدام مرکز است و در زندگی روزمره چطور خودش را نشان می‌دهد؟ ۲) کجا صدای خودش قوی‌تر شده و این یعنی چه؟ ۳) برای این هفته یک تمرین ساده‌ی رهایی از شرطی‌سازی پیشنهاد بده. کوتاه و عملی بنویس.",
      temperature: 0.85, maxTokens: 1400, title: "OLDMAN Conditioning"
    });
    out.textContent = res.ok ? res.text : ("خطا: " + res.error);
  }

  function todaySummary() {
    const borrowed = borrowedCenters();
    const today = load().filter(e => e.date === todayKey());
    return { borrowed: borrowed.size, checked: today.length };
  }

  return { render, check, askOldman, todaySummary, _stats: stats, _load: load, _borrowed: borrowedCenters };
})();
