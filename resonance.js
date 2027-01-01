// آمپر هم‌نوایی — طراحی از صفر: رابطه‌ی شهریار با آسمان و محیط، نه فقط آسمان
window.ResonanceModule = (function () {
  const clamp = v => Math.max(3, Math.min(97, Math.round(v)));
  function envEntries() {
    try { return JSON.parse(localStorage.getItem("oldman_env_log_v1") || "[]"); } catch (e) { return []; }
  }
  // کالیبراسیون شخصی: حس بدنی ثبت‌شده در برابر موج پیش‌بینی‌شده
  function calibration() {
    const list = envEntries().filter(e => typeof e.luck === "number" && typeof e.feeling === "number");
    if (list.length < 5) return { n: list.length, bias: 0, ready: false };
    const diffs = list.slice(-40).map(e => e.feeling * 16 - (e.luck - 50));
    const bias = Math.max(-14, Math.min(14, diffs.reduce((s, x) => s + x, 0) / diffs.length));
    return { n: list.length, bias, ready: true };
  }
  function compute() {
    const st = window.OLDMAN_STATE; if (!st) return null;
    const { pls, act, lk } = st;
    const moon = pls[2];
    const centers = new Set(); (act || []).forEach(x => (x.ch.c || []).forEach(c => centers.add(c)));
    const env = window.EnvModule && window.EnvModule.todaySummary();
    const cal = calibration();
    const hour = new Date().getHours();
    const moonLock = (act || []).some(x => x.isMoonLock);
    const exalted = moon && window.EXALTED_GATES && window.EXALTED_GATES.has(moon.gate);
    const detriment = moon && window.DETRIMENT_GATES && window.DETRIMENT_GATES.has(moon.gate);

    let flow = 0.55 * lk.action + 0.45 * lk.total + (moonLock ? 6 : 0);
    let friction = 100 - (0.6 * lk.total + 0.4 * lk.action) + (detriment ? 8 : 0) - (moonLock ? 5 : 0);
    let clarity = 50 + (moon && (moon.line === 6 || moon.line === 2) ? 12 : moon && moon.line === 3 ? -10 : 0)
      + (centers.size <= 3 ? 10 : centers.size >= 8 ? -8 : 2)
      + (env ? env.avg * 7 : 0)
      + (hour >= 5 && hour < 11 ? 5 : hour >= 23 || hour < 4 ? -4 : 0);
    let surprise = 38 + (moonLock ? 22 : 0) + (exalted ? 14 : 0) + Math.max(0, lk.total - 60) * 0.5
      + (env && env.avg > 0.5 ? 8 : 0);
    // کالیبراسیون شخصی روی جریان و وضوح
    flow += cal.bias * 0.7; clarity += cal.bias * 0.5; friction -= cal.bias * 0.4;

    // پنجره‌ی بعدی: اسکن ۲۴ ساعت
    let best = null;
    for (let h = 1; h <= 24; h++) {
      const d = new Date(Date.now() + h * 3600000);
      const p = window.calcPlanets(d), a = window.collectActiveChannels(p);
      const s = window.calcGalacticLuck(p, a, d).total;
      if (!best || s > best.s) best = { h, s, d };
    }
    // موج ۷ روزه (ظهر هر روز)
    const week = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(); dt.setDate(dt.getDate() + d); dt.setHours(12, 0, 0, 0);
      const p = window.calcPlanets(dt), a = window.collectActiveChannels(p);
      week.push({ d: dt, s: window.calcGalacticLuck(p, a, dt).total });
    }
    const dims = { flow: clamp(flow), friction: clamp(friction), clarity: clamp(clarity), surprise: clamp(surprise) };
    const guide = dims.flow >= 70 && dims.clarity >= 60 ? "روز اقدام و تصمیم است؛ گام را بردار."
      : dims.flow >= 70 ? "انرژی برای اقدام هست ولی وضوح کم است؛ عمل کن، تصمیم بزرگ را نگه دار."
      : dims.friction >= 65 ? "اصطکاک بالاست؛ مشاهده و نمونه‌برداری، نه فشار آوردن."
      : dims.clarity >= 70 ? "ذهن زلال است؛ روز دیدن الگو و برنامه‌ریزی آرام."
      : "موج متعادل است؛ ریتم خودت را نگه دار.";
    const avoid = dims.friction >= 65 ? "از تصمیم مالی و بحث سنگین دوری کن."
      : dims.clarity < 40 ? "از حکم نهایی دادن امروز دوری کن."
      : dims.flow < 40 ? "از شروع کار بزرگ دوری کن؛ انرژی‌ات را ذخیره کن."
      : "ممنوعیت خاصی نیست؛ به حس بدنت گوش بده.";
    const conf = cal.ready ? Math.min(92, 55 + cal.n) : 45 + cal.n * 4;
    return { dims, best, week, guide, avoid, cal, conf, env };
  }

  // نبض سریع کالیبراسیون: یک لمس، بدون فرم
  function lastQuick() {
    const list = envEntries();
    for (let i = list.length - 1; i >= 0; i--) if (list[i].source === "resonance-quick") return list[i];
    return null;
  }
  function pulse(feeling) {
    const st = window.OLDMAN_STATE || {};
    const moon = st.pls && st.pls[2];
    const d = new Date();
    const list = envEntries();
    list.push({
      date: d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0"),
      ts: Date.now(), places: [], people: [], person: "", feeling, signal: "", note: "",
      moonGate: moon ? moon.gate : null, luck: st.lk ? st.lk.total : null, source: "resonance-quick"
    });
    localStorage.setItem("oldman_env_log_v1", JSON.stringify(list.slice(-400)));
    if (navigator.vibrate) navigator.vibrate(35);
    render();
  }
  function signal(sig) {
    const list = envEntries();
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i].source === "resonance-quick") { list[i].signal = sig; break; }
    }
    localStorage.setItem("oldman_env_log_v1", JSON.stringify(list.slice(-400)));
    if (navigator.vibrate) navigator.vibrate(35);
    render();
  }
  function pulseHtml() {
    const last = lastQuick();
    const recent = last && Date.now() - last.ts < 10 * 60000;
    if (recent) {
      const icons = { "-2": "😖", "-1": "😐", "0": "😌", "1": "🙂", "2": "✨" };
      return '<div style="margin:10px 0;padding:12px;border-radius:14px;background:rgba(34,197,94,.1);border:1px solid rgba(34,197,94,.4);text-align:center">' +
        '<div>ثبت شد ' + (icons[last.feeling] || "") + ' پیرمرد شنیدت 🌿</div>' +
        (last.signal
          ? '<div style="opacity:.8;font-size:.85em;margin-top:4px">' + (last.signal === "surprise" ? "✨ نشانه‌ی شگفتی هم ثبت شد" : "🌧️ نشانه‌ی ناامیدی هم ثبت شد") + "</div>"
          : '<div style="font-size:.85em;opacity:.85;margin:6px 0">امروز نشانه‌ای هم بود؟ (اختیاری)</div>' +
            '<button onclick="window.ResonanceModule.signal(\'surprise\')" style="margin:2px;padding:9px 16px;border-radius:999px;border:1px solid rgba(234,179,8,.6);background:rgba(234,179,8,.15);color:inherit;font-size:1em">✨ شگفتی</button>' +
            '<button onclick="window.ResonanceModule.signal(\'disappointment\')" style="margin:2px;padding:9px 16px;border-radius:999px;border:1px solid rgba(100,116,139,.7);background:rgba(100,116,139,.18);color:inherit;font-size:1em">🌧️ ناامیدی</button>') +
        "</div>";
    }
    const opts = [[2,"✨","شارژم"],[1,"🙂","سبکم"],[0,"😌","معمولی"],[-1,"😐","سنگینم"],[-2,"😖","تخلیه‌ام"]];
    return '<div style="margin:10px 0;padding:12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14)">' +
      '<div style="text-align:center;font-weight:700;margin-bottom:8px">الان حس بدنت چطوره؟ یک لمس کافیه 🌿</div>' +
      '<div style="display:flex;gap:6px">' +
      opts.map(o => '<button onclick="window.ResonanceModule.pulse(' + o[0] + ')" style="flex:1;padding:12px 2px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:inherit;font-size:.82em;line-height:1.5"><span style="font-size:1.7em;display:block">' + o[1] + "</span>" + o[2] + "</button>").join("") +
      "</div></div>";
  }
  function bar(label, icon, v, color) {
    return '<div style="margin:7px 0"><div style="display:flex;justify-content:space-between;font-size:.86em"><span>' + icon + " " + label + '</span><b>' + v + '٪</b></div>' +
      '<div style="height:9px;border-radius:6px;background:rgba(255,255,255,.08);overflow:hidden"><div style="height:100%;width:' + v + '%;border-radius:6px;background:' + color + ';transition:width .8s"></div></div></div>';
  }
  function render() {
    const box = document.getElementById("resonanceBox"); if (!box) return;
    const r = compute(); if (!r) return;
    const fa = n => String(n).replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
    const time = r.best.d.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" });
    const days = ["یکشنبه","دوشنبه","سه‌شنبه","چهارشنبه","پنجشنبه","جمعه","شنبه"];
    box.innerHTML =
      '<div style="font-weight:800;font-size:1.05em">🌊 آمپر هم‌نوایی</div>' +
      '<div style="opacity:.75;font-size:.82em;margin-bottom:6px">رابطه‌ی تو با آسمان و محیط؛ نه فقط آسمان. اطمینان سنجش: ' + fa(r.conf) + '٪</div>' +
      pulseHtml() +
      bar("جریان", "🌀", r.dims.flow, "linear-gradient(90deg,#0ea5e9,#22c55e)") +
      bar("اصطکاک", "🪨", r.dims.friction, "linear-gradient(90deg,#f59e0b,#ef4444)") +
      bar("وضوح", "🔮", r.dims.clarity, "linear-gradient(90deg,#8b5cf6,#ec4899)") +
      bar("احتمال شگفتی", "✨", r.dims.surprise, "linear-gradient(90deg,#eab308,#f97316)") +
      '<div style="margin-top:10px;padding:10px;border-radius:12px;background:rgba(234,179,8,.1);border:1px solid rgba(234,179,8,.35)">' +
      "🧙‍♂️ " + r.guide + "<br><span style='opacity:.85'>⛔ " + r.avoid + "</span></div>" +
      '<div style="margin-top:8px;font-size:.9em">⏰ پنجره‌ی اوج بعدی: <b>' + fa(time) + '</b> (' + fa(r.best.h) + ' ساعت دیگر، موج ' + fa(r.best.s) + '٪)</div>' +
      '<div style="margin-top:10px;font-size:.85em;opacity:.85">موج ۷ روز آینده</div>' +
      '<div style="display:flex;gap:5px;align-items:flex-end;height:64px;margin-top:4px">' +
      r.week.map(w => '<div style="flex:1;text-align:center"><div style="height:' + Math.max(8, w.s * 0.5) + 'px;border-radius:6px 6px 0 0;background:' + (w.s >= 65 ? "#22c55e" : w.s >= 45 ? "#eab308" : "#64748b") + '"></div><div style="font-size:.68em;opacity:.8;margin-top:3px">' + days[w.d.getDay()].slice(0, 2) + "<br>" + fa(w.s) + "</div></div>").join("") +
      "</div>" +
      '<div style="margin-top:8px;font-size:.8em;opacity:.75">' +
      (r.cal.ready
        ? "🎯 کالیبراسیون شخصی فعال است (" + fa(r.cal.n) + " ثبت حس بدنی)؛ آمپر دارد از خودت یاد می‌گیرد."
        : "🎯 کالیبراسیون شخصی: " + fa(r.cal.n) + " از ۵ ثبت حس بدنی؛ در محیط‌سنج ثبت کن تا آمپر از خودت یاد بگیرد.") +
      "</div>";
  }
  return { render, compute, pulse, signal };
})();
