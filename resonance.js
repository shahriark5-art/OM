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
  return { render, compute };
})();
