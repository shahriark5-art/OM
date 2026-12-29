// =========================================================================
// MODULE 5: SHAHRIAR'S 14 SILVER RINGS & TALISMAN AI ORACLE (gems.js v2.0)
// =========================================================================
window.GemTalismanModule = (function () {
  let currentIntent = "auto";
  let isBusy = false;

  const HISTORY_KEY = "oldman_gem_daily_history_v3";
  const LOCK_KEY = "oldman_gem_daily_lock_v1";
  const FEEL_KEY = "oldman_gem_feel_v1";
  let aiOutputCache = "";

  // حاکم سنتی روزهای هفته (۰ = یکشنبه ... ۶ = شنبه)
  const DAY_RULERS = [
    { planet: "خورشید", name: "یکشنبه" },
    { planet: "ماه", name: "دوشنبه" },
    { planet: "مریخ", name: "سه‌شنبه" },
    { planet: "عطارد", name: "چهارشنبه" },
    { planet: "مشتری", name: "پنج‌شنبه" },
    { planet: "زهره", name: "جمعه" },
    { planet: "زحل", name: "شنبه" }
  ];

  const ZODIAC_ELEMENTS = [
    { sign: "حمل", el: "fire", fa: "آتش" },
    { sign: "ثور", el: "earth", fa: "خاک" },
    { sign: "جوزا", el: "air", fa: "هوا" },
    { sign: "سرطان", el: "water", fa: "آب" },
    { sign: "اسد", el: "fire", fa: "آتش" },
    { sign: "سنبله", el: "earth", fa: "خاک" },
    { sign: "میزان", el: "air", fa: "هوا" },
    { sign: "عقرب", el: "water", fa: "آب" },
    { sign: "قوس", el: "fire", fa: "آتش" },
    { sign: "جدی", el: "earth", fa: "خاک" },
    { sign: "دلو", el: "air", fa: "هوا" },
    { sign: "حوت", el: "water", fa: "آب" }
  ];

  // کلکسیون ۱۴ انگشتر نقره شهریار با توازن عنصری، سیاره‌ای و کاربردی
  const GEMS = [
    {
      id: 1, name: "عقیق سرخ (در رکاب نقره)", short: "عقیق سرخ",
      color: "#ef4444", glow: "rgba(239, 68, 68, 0.28)", icon: "🔴",
      element: "fire",
      planets: ["مریخ", "خورشید", "زمین"],
      centers: ["sacral", "root", "heart"],
      roles: ["wealth", "action"], fiery: true,
      finger: "انگشت دست راست (انگشت سوم یا چهارم)",
      vibe: "افزایش نیروی حیات، جسارت اقدام، برکت در روزی و غلبه بر سستی و تردید"
    },
    {
      id: 2, name: "گارنت / لعل آتشین (در رکاب نقره)", short: "گارنت",
      color: "#be123c", glow: "rgba(190, 18, 60, 0.3)", icon: "🍷",
      element: "fire",
      planets: ["مریخ", "پلوتو"],
      centers: ["root", "sacral", "heart"],
      roles: ["action", "charisma"], fiery: true,
      finger: "انگشت اشاره یا انگشت چهارم دست راست",
      vibe: "شارژر پرقدرت انرژی بدنی، مغناطیس شخصی، استقامت در پروژه‌های سنگین و بیداری شور زندگی"
    },
    {
      id: 3, name: "مالاکیت / مرمر سبز (در رکاب نقره)", short: "مالاکیت",
      color: "#10b981", glow: "rgba(16, 185, 129, 0.28)", icon: "🟢",
      element: "water",
      planets: ["زهره", "مشتری"],
      centers: ["heart", "g", "solar"],
      roles: ["wealth", "shield"], fiery: false,
      finger: "انگشت چهارم دست چپ یا راست",
      vibe: "سنگ تحول و جذب فرصت‌های مالی، سپر قوی در برابر امواج سنگین محیطی و بازکننده گره‌های عاطفی"
    },
    {
      id: 4, name: "ابسیدین / شیشه آتشفشانی (در رکاب نقره)", short: "ابسیدین",
      color: "#64748b", glow: "rgba(100, 116, 139, 0.32)", icon: "🖤",
      element: "earth",
      planets: ["زحل", "پلوتو", "گره جنوبی"],
      centers: ["root", "spleen"],
      roles: ["shield", "intuition"], fiery: false,
      finger: "انگشت میانی دست چپ یا راست",
      vibe: "آینه سیاه حقیقت؛ برش‌دهنده فوری انرژی‌های منفی، تخلیه تنش و لنگر انداختن عمیق در زمین"
    },
    {
      id: 5, name: "دُرّ نجف / کوارتز زلال (در رکاب نقره)", short: "دُرّ خالص",
      color: "#e2e8f0", glow: "rgba(226, 232, 240, 0.3)", icon: "💎",
      element: "water",
      planets: ["ماه", "نپتون", "اورانوس"],
      centers: ["head", "ajna", "g"],
      roles: ["shield", "intuition", "charisma"], fiery: false,
      finger: "انگشت چهارم دست راست",
      vibe: "هم‌ذات‌ترین نگین با هاله آینه‌ای رفلکتور؛ شفافیت محض ذهن، تقویت شهود و پاک‌سازی هاله از شرطی‌شدگی"
    },
    {
      id: 6, name: "آمیتیست / یاقوت ارغوانی (در رکاب نقره)", short: "آمیتیست",
      color: "#a855f7", glow: "rgba(168, 85, 247, 0.28)", icon: "🟣",
      element: "water",
      planets: ["نپتون", "مشتری", "ماه"],
      centers: ["head", "ajna"],
      roles: ["shield", "intuition"], fiery: false,
      finger: "انگشت میانی یا چهارم دست چپ",
      vibe: "کیمیای آرامش ذهن؛ تبدیل نشخوار فکری به شهود خالص، ارتقای کیفیت خواب و دیدِ کل‌نگر"
    },
    {
      id: 7, name: "عقیق سوسنی (در رکاب نقره)", short: "عقیق سوسنی",
      color: "#ec4899", glow: "rgba(236, 72, 153, 0.26)", icon: "🌸",
      element: "air",
      planets: ["زهره", "عطارد", "ماه"],
      centers: ["solar", "throat", "g"],
      roles: ["charisma", "wealth"], fiery: false,
      finger: "انگشت چهارم دست راست یا چپ",
      vibe: "لطافت روح، گشایش در روابط و مذاکرات دوستانه، رفع دلتنگی و ایجاد هماهنگی عاطفی"
    },
    {
      id: 8, name: "شفت‌العبد (در رکاب نقره)", short: "شفت‌العبد",
      color: "#991b1b", glow: "rgba(153, 27, 27, 0.32)", icon: "🛡️",
      element: "earth",
      planets: ["مریخ", "زحل", "پلوتو"],
      centers: ["spleen", "root", "heart"],
      roles: ["shield", "action"], fiery: false,
      finger: "انگشت کوچک یا چهارم دست راست",
      vibe: "زره نفوذناپذیر انرژی؛ حفظ اقتدار در جمع‌های سنگین، دفع چشم‌زخم و تقویت غریزه بقا در مرکز طحال"
    },
    {
      id: 9, name: "زبرجد / پریدوت (در رکاب نقره)", short: "زبرجد",
      color: "#84cc16", glow: "rgba(132, 204, 22, 0.3)", icon: "💚",
      element: "fire",
      planets: ["خورشید", "عطارد", "زهره"],
      centers: ["heart", "solar", "g"],
      roles: ["wealth", "charisma"], fiery: false,
      finger: "انگشت چهارم یا کوچک دست راست",
      vibe: "نگین خورشید تابان؛ جذب برکت و ثروت حلال، نشاط قلبی، خوش‌شانسی و گشودن درهای بسته اقتصادی"
    },
    {
      id: 10, name: "فیروزه اصیل (در رکاب نقره)", short: "فیروزه",
      color: "#06b6d4", glow: "rgba(6, 182, 212, 0.3)", icon: "🩵",
      element: "air",
      planets: ["مشتری", "زهره", "گره شمالی"],
      centers: ["throat", "g", "ajna"],
      roles: ["wealth", "charisma", "shield"], fiery: false,
      finger: "انگشت چهارم دست راست یا چپ",
      vibe: "نگین اقبال و نفوذ کلام؛ هماهنگ‌کننده مرکز گلو، جلب نظر خیرخواهان و محافظت در سفر و معامله"
    },
    {
      id: 11, name: "عقیق شجر (در رکاب نقره)", short: "عقیق شجر",
      color: "#d97706", glow: "rgba(217, 119, 6, 0.28)", icon: "🌿",
      element: "earth",
      planets: ["عطارد", "زمین", "زحل"],
      centers: ["g", "spleen", "root"],
      roles: ["wealth", "action", "intuition"], fiery: false,
      finger: "انگشت چهارم دست راست",
      vibe: "ریشه در زمین و شاخه در افلاک؛ ثبات قدم در پروژه‌های بلندمدت، هم‌نوایی با ریتم طبیعت و آرامش عمیق"
    },
    {
      id: 12, name: "توپاز درخشان (در رکاب نقره)", short: "توپاز",
      color: "#38bdf8", glow: "rgba(56, 189, 248, 0.3)", icon: "💠",
      element: "fire",
      planets: ["مشتری", "خورشید", "عطارد"],
      centers: ["throat", "ajna", "solar"],
      roles: ["charisma", "wealth", "action"], fiery: false,
      finger: "انگشت اشاره دست راست (انگشت مشتری)",
      vibe: "شفافیت فکر و بیان برنده؛ جذب موفقیت، اعتمادبه‌نفس در مذاکرات مهم و روشن کردن مسیر تصمیم‌گیری"
    },
    {
      id: 13, name: "لاجورد کهکشانی (در رکاب نقره)", short: "لاجورد",
      color: "#3b82f6", glow: "rgba(59, 130, 246, 0.32)", icon: "🌌",
      element: "air",
      planets: ["زحل", "اورانوس", "عطارد"],
      centers: ["ajna", "throat", "head"],
      roles: ["charisma", "intuition", "shield"], fiery: false,
      finger: "انگشت اشاره یا میانی دست راست",
      vibe: "سنگ حکیمان و رصدگران آسمان؛ بیداری چشم سوم (آجنا)، اقتدار کلامی و دریافت حقیقت بدون پرده"
    },
    {
      id: 14, name: "عقیق مشکی / اونیکس (در رکاب نقره)", short: "عقیق مشکی",
      color: "#94a3b8", glow: "rgba(148, 163, 184, 0.28)", icon: "⚫",
      element: "earth",
      planets: ["زحل", "مریخ"],
      centers: ["root", "sacral", "spleen"],
      roles: ["shield", "action"], fiery: false,
      finger: "انگشت میانی دست راست",
      vibe: "استوار همچون کوه؛ تمرکز لیزری، کنترل تکانه و هیجان، حفظ مرزهای شخصی و جذب انرژی‌های پراکنده"
    }
  ];

  // تزریق استایل اختصاصی نوار جواهرنشان
  (function injectGemStyles() {
    if (document.getElementById("gem-talisman-styles")) return;
    const st = document.createElement("style");
    st.id = "gem-talisman-styles";
    st.textContent = `
      .gem-bar-card {
        background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(8, 12, 26, 0.96));
        backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
        border: 1.5px solid rgba(245, 197, 107, 0.45);
        border-radius: 18px; padding: 10px 13px; margin: 8px 0 12px;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.6);
        transition: all 0.35s ease;
      }
      .gem-compact-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; cursor: pointer;
      }
      .gem-orb-badge {
        width: 36px; height: 36px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        font-size: 1.15rem; flex-shrink: 0;
        border: 1.5px solid rgba(255,255,255,0.35);
        box-shadow: 0 0 16px rgba(245,197,107,0.4);
      }
      .gem-main-info { flex: 1; min-width: 0; }
      .gem-top-label { font-size: 0.66rem; color: #94a3b8; display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
      .gem-selected-title { font-size: 0.85rem; font-weight: 900; color: #fef08a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .gem-expand-pill {
        font-size: 0.68rem; padding: 4px 9px; border-radius: 99px;
        background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14);
        color: #7dd3fc; font-weight: 700; flex-shrink: 0;
      }
      .gem-drawer {
        display: none; margin-top: 11px; padding-top: 10px;
        border-top: 1px dashed rgba(255,255,255,0.14);
        font-size: 0.78rem; line-height: 1.8; color: #e2e8f0;
      }
      .gem-drawer.open { display: block; }
      .gem-intent-tabs { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 9px; }
      .gem-intent-btn {
        flex: 1 1 28%;
        background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1);
        color: #94a3b8; font-family: inherit; font-size: 0.66rem; padding: 6px 4px; border-radius: 9px;
        cursor: pointer; text-align: center; transition: 0.2s;
      }
      .gem-intent-btn.active {
        background: rgba(245, 197, 107, 0.22); border-color: #f5c56b; color: #fff; font-weight: 800;
      }
      .gem-meta-badges {
        display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 8px;
      }
      .gem-meta-chip {
        font-size: 0.65rem; padding: 2px 8px; border-radius: 99px;
        background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.28);
        color: #bae6fd;
      }
      .gem-reason-box {
        background: rgba(255,255,255,0.03); border-right: 3px solid #f5c56b;
        border-radius: 10px; padding: 8px 10px; margin-bottom: 8px;
      }
      .gem-duo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 8px; }
      .gem-mini-card {
        background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
        border-radius: 9px; padding: 7px 8px; font-size: 0.71rem;
      }
      .gem-ai-btn {
        width: 100%; padding: 9px 12px; border-radius: 10px;
        border: 1px solid rgba(245, 197, 107, 0.65);
        background: linear-gradient(135deg, rgba(245,197,107,0.25), rgba(217,119,6,0.35));
        color: #fef08a; font-family: inherit; font-size: 0.77rem; font-weight: 900; cursor: pointer;
      }
      .gem-ai-output {
        display: none; margin-top: 9px; padding: 10px 11px; border-radius: 10px;
        background: rgba(6, 10, 22, 0.94); border-right: 3.5px solid #38bdf8;
        color: #e0f2fe; font-size: 0.78rem; line-height: 1.9; text-align: justify;
      }
    `;
    document.head.appendChild(st);
  })();

  function getDateKey(dt) {
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function saveTodaySelection(todayKey, gemId) {
    try {
      const hist = loadHistory();
      if (hist[todayKey] === gemId) return;
      hist[todayKey] = gemId;
      // فقط ۷ روز اخیر نگه داشته شود
      const keys = Object.keys(hist).sort().slice(-60);
      const trimmed = {};
      keys.forEach((k) => { trimmed[k] = hist[k]; });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
    } catch (e) {}
  }

  function getRecentCooldownPenalty(gemId, now) {
    const hist = loadHistory();
    const penalties = [30, 18, 10, 5]; // دیروز تا ۴ روز پیش
    for (let i = 1; i <= 4; i++) {
      const prev = new Date(now.getTime() - i * 86400000);
      const key = getDateKey(prev);
      if (hist[key] === gemId) {
        return penalties[i - 1];
      }
    }
    return 0;
  }

  // موتور امتیازدهی متوازن، نجومی و ضدِ تکرار برای هر ۱۴ انگشتر
  function rankGemsForMoment(now, pls, act, lk, intent, skipWrite) {
    const dt = now instanceof Date ? now : new Date();
    const moon = pls && pls[2] ? pls[2] : { gate: 1, line: 1, lon: 0 };
    const moonLon = typeof moon.lon === "number" ? ((moon.lon % 360) + 360) % 360 : 0;
    const moonZodiac = ZODIAC_ELEMENTS[Math.floor(moonLon / 30) % 12];
    const dayInfo = DAY_RULERS[dt.getDay()];

    const isDetriment = window.DETRIMENT_GATES && window.DETRIMENT_GATES.has(moon.gate);
    const isExalted = window.EXALTED_GATES && window.EXALTED_GATES.has(moon.gate);
    const luck = lk || { total: 55, wealth: 55, love: 55, action: 55 };

    // تفکیک سیارات سریع (ماه، خورشید، زمین، عطارد، زهره، مریخ) از سیارات کند
    const fastActivePlanets = new Set();
    const slowActivePlanets = new Set();
    const activeCenters = new Set();

    if (Array.isArray(act)) {
      act.forEach((x) => {
        if (x.ch && Array.isArray(x.ch.c)) {
          x.ch.c.forEach((c) => activeCenters.add(c));
        }
        if (x.p && x.p.n) {
          if (x.isMoonLock || x.p.fast) fastActivePlanets.add(x.p.n);
          else slowActivePlanets.add(x.p.n);
        }
      });
    }

    // تشخیص ضعیف‌ترین بُعدِ آمپر شانس برای تقویت جبرانی
    const subScores = [
      { key: "wealth", val: luck.wealth, lbl: "تقویت بخش مالی" },
      { key: "charisma", val: luck.love, lbl: "تقویت هماهنگی و روابط" },
      { key: "action", val: luck.action, lbl: "شارژ انرژی اقدام" }
    ].sort((a, b) => a.val - b.val);
    const weakestNeed = subScores[0].val < 54 ? subScores[0] : null;

    // عدد روز سال برای شکستن تساویِ طبیعی بین سنگ‌های هم‌خانواده
    const startOfYear = new Date(dt.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((dt - startOfYear) / 86400000);

    const scored = GEMS.map((g) => {
      let score = 30;
      const reasons = [];

      // ۱. تطبیق با نیت انتخابی کاربر (در صورت خروج از حالت خودکار)
      if (intent !== "auto") {
        if (g.roles.includes(intent)) {
          score += 36;
          const intentNames = {
            wealth: "برکت و کار",
            shield: "آرامش و حفاظت",
            intuition: "شهود و خلوت",
            charisma: "کاریزما و بیان"
          };
          reasons.push("هماهنگ با نیت «" + (intentNames[intent] || intent) + "»");
        } else {
          score -= 10;
        }
      }

      // ۲. حاکمیت سیاره‌ای روز هفته (موتور چرخش طبیعی هفتگی)
      if (g.planets[0] === dayInfo.planet) {
        score += 20;
        reasons.push("هم‌فرکانس با حاکم " + dayInfo.name + " (" + dayInfo.planet + ")");
      } else if (g.planets.includes(dayInfo.planet)) {
        score += 13;
        reasons.push("همراهی با سیاره‌ی " + dayInfo.name + " (" + dayInfo.planet + ")");
      }

      // ۳. هم‌عنصری با برجِ فعلی ماه (چرخش هر ۲.۳ روز بین آتش، خاک، هوا و آب)
      if (g.element === moonZodiac.el) {
        score += 18;
        reasons.push("هم‌عنصر با ماه در برج " + moonZodiac.sign + " (عنصر " + moonZodiac.fa + ")");
      }

      // ۴. ترانزیت سیارات سریع (با سقف مشخص تا سنگ‌های ۳سیاره انحصار نگیرند)
      const matchedFast = g.planets.find((p) => fastActivePlanets.has(p));
      const matchedSlow = g.planets.find((p) => slowActivePlanets.has(p));
      if (matchedFast) {
        score += 16;
        reasons.push("قفل مستقیم با موج زنده «" + matchedFast + "»");
      } else if (matchedSlow) {
        score += 6;
      }

      // ۵. تطبیق با مراکز فعال (با سقف عادلانه ۱۰ امتیاز برای همه سنگ‌ها)
      const hasCenterMatch = g.centers.some((c) => activeCenters.has(c));
      if (hasCenterMatch) {
        score += 10;
      }

      // ۶. وضعیت خاص رفلکتور و نقش جبرانی آمپر شانس
      if ((!act || act.length === 0) && g.roles.includes("intuition")) {
        score += 16;
        reasons.push("حفظ شفافیت آینه‌ای در میدان باز رفلکتور");
      }
      if ((isDetriment || luck.total < 35) && g.roles.includes("shield")) {
        score += 17;
        reasons.push("سپر آرامش در فاز احتیاط آسمان");
      }
      if ((isDetriment || luck.total < 33) && g.fiery) {
        score -= 16;
      }
      if ((isExalted || luck.total >= 68) && (g.roles.includes("wealth") || g.roles.includes("charisma"))) {
        score += 10;
        reasons.push("تثبیت موج صعودی و اقبال امروز");
      }
      if (weakestNeed && g.roles.includes(weakestNeed.key)) {
        score += 12;
        reasons.push("جبران و " + weakestNeed.lbl);
      }

      // ۷. هارمونیِ ظریفِ دروازه و خط ماه + روز سال (تنوع دقیق بین سنگ‌های هم‌خانواده)
      const harmonicWave = ((moon.gate * 7 + dayOfYear * 5 + g.id * 11) % 15);
      score += harmonicWave;

      // ۸. ضدِ تکرار + چرخش عادلانه: سنگ‌های کم‌انتخاب‌شده پاداش می‌گیرند
      if (intent === "auto") {
        score -= getRecentCooldownPenalty(g.id, dt);
        const hist = loadHistory();
        const recentKeys = Object.keys(hist).sort().slice(-28);
        const timesPicked = recentKeys.filter(k => hist[k] === g.id).length;
        const expected = recentKeys.length / GEMS.length;
        score += Math.max(0, Math.min(26, (expected - timesPicked) * 7));
        // خنثی‌سازی مزیت سنگ‌های سه‌سیاره‌ای
        score -= Math.max(0, g.planets.length - 2) * 5;
      }

      return { gem: g, score, reasons };
    });

    scored.sort((a, b) => b.score - a.score);

    // ثبت انتخاب امروز برای جلوگیری از تکرار فردا (فقط در حالت خودکار)
    if (intent === "auto" && scored[0] && !skipWrite) {
      saveTodaySelection(getDateKey(dt), scored[0].gem.id);
    }

    // انتخاب نگین مکمل (ترجیحاً از عنصر یا نقش متفاوت برای پوشش کامل روز)
    const primary = scored[0];
    const secondary =
      scored.slice(1, 6).find((x) => x.gem.element !== primary.gem.element) ||
      scored[1];

    // انتخاب نگینی که امروز بهتر است استراحت کند
    let avoidGem = scored[scored.length - 1].gem;
    if (isDetriment || luck.total < 35) {
      const fieryOne = GEMS.find((x) => x.fiery && x.id !== primary.gem.id && x.id !== secondary.gem.id);
      if (fieryOne) avoidGem = fieryOne;
    }

    // تبدیل امتیاز به درصد خوانا
    const matchPct = Math.max(38, Math.min(97, Math.round(42 + (primary.score - 50) * 0.85)));

    return {
      primary,
      secondary,
      avoid: avoidGem,
      dayInfo,
      moonZodiac,
      matchPct
    };
  }


  function dayAnchor(dateKey) {
    const [y, m, d] = dateKey.split("-").map(Number);
    return new Date(y, m - 1, d, 8, 0, 0);
  }
  function skyAt(dt) {
    window.__inSpeedProbe = true;
    let pls;
    try { pls = window.calcPlanets(dt); } finally { window.__inSpeedProbe = false; }
    const act = window.collectActiveChannels ? window.collectActiveChannels(pls) : [];
    const lk = window.calcGalacticLuck ? window.calcGalacticLuck(pls, act, dt) : { total: 55, wealth: 55, love: 55, action: 55 };
    return { pls, act, lk };
  }
  function getDailyLock(now) {
    const todayKey = getDateKey(now);
    try {
      const lock = JSON.parse(localStorage.getItem(LOCK_KEY) || "null");
      if (lock && lock.date === todayKey) return lock;
    } catch (e) {}
    const anchor = dayAnchor(todayKey);
    const sky = skyAt(anchor);
    const ranked = rankGemsForMoment(anchor, sky.pls, sky.act, sky.lk, "auto");
    const lock = {
      date: todayKey, gemId: ranked.primary.gem.id,
      score: ranked.primary.score, matchPct: ranked.matchPct,
      reasons: ranked.primary.reasons
    };
    try { localStorage.setItem(LOCK_KEY, JSON.stringify(lock)); } catch (e) {}
    saveTodaySelection(todayKey, lock.gemId);
    return lock;
  }
  function tomorrowPreview(now) {
    const tomorrow = new Date(now.getTime() + 86400000);
    const key = getDateKey(tomorrow);
    const anchor = dayAnchor(key);
    const sky = skyAt(anchor);
    const ranked = rankGemsForMoment(anchor, sky.pls, sky.act, sky.lk, "auto", true);
    return ranked.primary.gem;
  }
  window.logGemFeeling = function (ev, gemId, feeling) {
    if (ev) ev.stopPropagation();
    let list = [];
    try { list = JSON.parse(localStorage.getItem(FEEL_KEY) || "[]"); } catch (e) {}
    list.push({ ts: Date.now(), date: getDateKey(new Date()), gemId, feeling });
    try { localStorage.setItem(FEEL_KEY, JSON.stringify(list.slice(-400))); } catch (e) {}
    if (window.OLDMAN_STATE) update(window.OLDMAN_STATE.now, window.OLDMAN_STATE.pls, window.OLDMAN_STATE.act, window.OLDMAN_STATE.lk);
  };
  function gemFeelStats() {
    let list = [];
    try { list = JSON.parse(localStorage.getItem(FEEL_KEY) || "[]"); } catch (e) {}
    const by = {};
    list.forEach(e => {
      if (!by[e.gemId]) by[e.gemId] = { gemId: e.gemId, charged: 0, neutral: 0, drained: 0 };
      by[e.gemId][e.feeling]++;
    });
    return { list, stats: Object.values(by) };
  }
  window.askGemPattern = async function (ev) {
    if (ev) ev.stopPropagation();
    const outBox = document.getElementById("gemAiOutputBox");
    if (!outBox) return;
    const { list, stats } = gemFeelStats();
    if (list.length < 5) { outBox.style.display = "block"; outBox.textContent = "هنوز داده کم است؛ چند حس دیگر ثبت کن."; return; }
    outBox.style.display = "block";
    outBox.textContent = "پیرمرد جواهرشناس دارد حافظه‌ی نگین‌هایت را می‌خواند…";
    const nameOf = id => (GEMS.find(g => g.id === id) || {}).short || id;
    const lines = stats.map(x => nameOf(x.gemId) + ": شارژ " + x.charged + "، خنثی " + x.neutral + "، تخلیه " + x.drained).join("\n");
    const res = await callGemAI(
      "تو «پیرمرد جواهرشناس» هستی و به شهریار، رفلکتور ۶/۲، مشاوره می‌دهی. فارسی روان و گرم بنویس.",
      "ثبت حس شهریار با هر نگین:\n" + lines + "\n\nبگو کدام سنگ واقعاً با او هماهنگ‌تر است، کدام را کمتر بپوشد و یک نکته‌ی عملی برای چرخش انگشترهایش بده. کوتاه و صمیمی."
    );
    aiOutputCache = res.ok ? res.text.replace(/\n/g, "<br/>") : ("⚠️ " + (res.error || "خطا"));
    outBox.innerHTML = aiOutputCache;
  };

  window.toggleGemDrawer = function () {
    const dr = document.getElementById("gemDrawerBox");
    const pill = document.getElementById("gemExpandPill");
    if (!dr) return;
    const isOpen = dr.classList.toggle("open");
    if (pill) pill.textContent = isOpen ? "بستن ▴" : "کالبدشکافی ▾";
  };

  window.setGemIntent = function (ev, intentMode) {
    if (ev) ev.stopPropagation();
    currentIntent = intentMode;
    if (window.OLDMAN_STATE) {
      update(window.OLDMAN_STATE.now, window.OLDMAN_STATE.pls, window.OLDMAN_STATE.act, window.OLDMAN_STATE.lk);
      const dr = document.getElementById("gemDrawerBox");
      const pill = document.getElementById("gemExpandPill");
      if (dr) dr.classList.add("open");
      if (pill) pill.textContent = "بستن ▴";
    }
  };

  // فراخوانی یکپارچه از لایه‌ی مشترک هوش مصنوعی (ai.js)
  async function callGemAI(systemPrompt, userPrompt) {
    return window.OldmanAI.call({
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.8,
      maxTokens: 4096,
      title: "OLDMAN Gem Oracle"
    });
  }

  window.askGemAIOracle = async function (ev) {
    if (ev) ev.stopPropagation();
    if (isBusy) return;

    const outBox = document.getElementById("gemAiOutputBox");
    const btn = document.getElementById("gemAiAskBtn");
    if (!outBox || !btn) return;

    isBusy = true;
    btn.disabled = true;
    btn.textContent = "💍 پیرمرد جواهرشناس در حال سنجش ارتعاش سنگ‌ها...";
    outBox.style.display = "block";
    outBox.innerHTML = "در حال تطبیق ۱۴ انگشتر نقره با حاکم روز، برج ماه و کانال‌های فعال امروز...";

    const state = window.OLDMAN_STATE || {};
    const now = state.now || new Date();
    const pls = state.pls || (window.calcPlanets ? window.calcPlanets(now) : []);
    const act = state.act || [];
    const lk = state.lk || { total: 55, wealth: 50, love: 50, action: 50 };
    const moon = pls[2] || { gate: 1, line: 1, lon: 0 };
    const ranked = rankGemsForMoment(now, pls, act, lk, currentIntent);

    const activeChStr = act.length > 0
      ? act.map((x) => x.ch.name + " (توسط " + x.p.n + ")").join("، ")
      : "هیچ کانالی قفل نیست (میدان کاملاً باز و آینه‌ای رفلکتور)";
    const moonTheme = (window.GATE_THEMES && window.GATE_THEMES[moon.gate]) || "حضور و شهود";

    const intentMap = {
      auto: "هماهنگی کلی با موج آسمان امروز",
      wealth: "جذب رزق، برکت مالی و موفقیت در کار",
      shield: "سپر حفاظتی، آرامش و دفع انرژی سنگین",
      intuition: "شهود، خلوت، مراقبه و سفر درونی",
      charisma: "کاریزما، نفوذ کلام و بیان اثرگذار"
    };

    const systemPrompt = [
      "شما «پیرمرد جواهرشناس و حکیم» هستید و به «شهریار» (Reflector 6/2) مشاوره می‌دهید.",
      "کل پاسخ باید کاملاً به زبان فارسی روان، گرم، دقیق و مستقیم باشد؛ بدون هیچ متن انگلیسی یا مقدمه اضافی.",
      "از ذکر شماره دروازه‌های عددی خودداری کن و با لحن حکیمانه و کاربردی در ۴ تا ۵ جمله بنویس."
    ].join("\n");

    const userPrompt = [
      `روز هفته: ${ranked.dayInfo.name} (حاکم روز: ${ranked.dayInfo.planet})`,
      `موقعیت ماه: برج ${ranked.moonZodiac.sign} (عنصر ${ranked.moonZodiac.fa}) — تم لحظه: «${moonTheme}»`,
      `کانال‌های فعال: ${activeChStr}`,
      `آمپر شانس: کل ${lk.total}% | مالی ${lk.wealth}% | روابط ${lk.love}% | اقدام ${lk.action}%`,
      `نیت انتخابی شهریار: «${intentMap[currentIntent]}»`,
      `پیشنهاد اول: ${ranked.primary.gem.name} (${ranked.primary.gem.finger})`,
      `پیشنهاد مکمل: ${ranked.secondary.gem.short}`,
      `نگینِ در استراحت امروز: ${ranked.avoid.short}`,
      ``,
      `بگو: ۱) چرا امروز «${ranked.primary.gem.short}» بهترین لنگر برای هاله شهریار است؟ ۲) چه زمانی در طول امروز از مکمل («${ranked.secondary.gem.short}») کمک بگیرد؟ ۳) چرا امروز بهتر است «${ranked.avoid.short}» در جعبه استراحت کند؟`
    ].join("\n");

    const aiRes = await callGemAI(systemPrompt, userPrompt);

    if (aiRes.ok) {
      const safeHtml = aiRes.text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br/>");
      aiOutputCache =
        '<div style="font-size:0.7rem;color:#7dd3fc;font-weight:800;margin-bottom:5px">✨ نسخه جواهرشناس (' + aiRes.source + '):</div>' +
        safeHtml;
      outBox.innerHTML = aiOutputCache;
    } else {
      outBox.innerHTML =
        '<span style="color:#fca5a5">⚠️ ' + (aiRes.error || "خطا در ارتباط با هوش مصنوعی") + '</span>';
    }

    btn.disabled = false;
    btn.textContent = "🔮 استخاره و تحلیل عمیق نگین امروز با هوش مصنوعی";
    isBusy = false;
  };

  function update(now, pls, act, lk) {
    const container = document.getElementById("gemTalismanMount");
    if (!container || !pls || pls.length === 0) return;

    const drawerEl = document.getElementById("gemDrawerBox");
    const wasOpen = true; // داخل پنل حبابی، جزئیات نگین از همان اول باز است

    const ranked = rankGemsForMoment(now, pls, act, lk, currentIntent, true);
    let top = ranked.primary.gem;
    let topReasons = ranked.primary.reasons;
    let topPct = ranked.matchPct;
    if (currentIntent === "auto") {
      const lock = getDailyLock(now instanceof Date ? now : new Date());
      const lockedGem = GEMS.find(g => g.id === lock.gemId);
      if (lockedGem) {
        top = lockedGem;
        topReasons = lock.reasons || topReasons;
        topPct = lock.matchPct || topPct;
      }
    }
    const tomorrowGem = currentIntent === "auto" ? tomorrowPreview(now instanceof Date ? now : new Date()) : null;
    const feelStats = gemFeelStats();
    window.__gemPrimary = { short: top.short, color: top.color, icon: top.icon, finger: top.finger };
    const sec = ranked.secondary.gem.id === top.id ? ranked.primary.gem : ranked.secondary.gem;
    const secReason = (ranked.secondary.reasons && ranked.secondary.reasons[0]) || "پوشش موج لحظه‌ای آسمان";
    const avd = ranked.avoid;
    const reasonText = topReasons.length > 0
      ? topReasons.slice(0, 3).join(" • ")
      : "تنظیم‌کننده ارتعاش نقره و ماه با هاله امروز شما";

    container.innerHTML =
      '<div class="gem-bar-card" style="border-color:' + top.color + ';box-shadow:0 8px 26px ' + top.glow + '">' +
        '<div class="gem-compact-row">' +
          '<div class="gem-orb-badge" style="background:radial-gradient(circle at 30% 30%, #fff, ' + top.color + ' 65%, #020617)">' + top.icon + '</div>' +
          '<div class="gem-main-info">' +
            '<div class="gem-top-label"><span>💍 نگین ثابت ' + ranked.dayInfo.name + '</span><span>• هم‌فرکانسی ' + topPct + '%</span></div>' +
            '<div class="gem-selected-title" style="color:' + top.color + '">' + top.name + '</div>' +
          '</div>' +
          '' +
        '</div>' +

        '<div id="gemDrawerBox" class="gem-drawer' + (wasOpen ? " open" : "") + '">' +
          '<div class="gem-intent-tabs">' +
            '<button class="gem-intent-btn' + (currentIntent === "auto" ? " active" : "") + '" onclick="window.setGemIntent(event, \'auto\')">✨ موج آسمان</button>' +
            '<button class="gem-intent-btn' + (currentIntent === "wealth" ? " active" : "") + '" onclick="window.setGemIntent(event, \'wealth\')">💰 برکت و کار</button>' +
            '<button class="gem-intent-btn' + (currentIntent === "shield" ? " active" : "") + '" onclick="window.setGemIntent(event, \'shield\')">🛡️ آرامش و سپر</button>' +
            '<button class="gem-intent-btn' + (currentIntent === "intuition" ? " active" : "") + '" onclick="window.setGemIntent(event, \'intuition\')">👁️ شهود و خلوت</button>' +
            '<button class="gem-intent-btn' + (currentIntent === "charisma" ? " active" : "") + '" onclick="window.setGemIntent(event, \'charisma\')">🗣️ کاریزما</button>' +
          '</div>' +

          '<div class="gem-meta-badges">' +
            '<span class="gem-meta-chip">🪐 حاکم ' + ranked.dayInfo.name + ': ' + ranked.dayInfo.planet + '</span>' +
            '<span class="gem-meta-chip">🌙 ماه در ' + ranked.moonZodiac.sign + ' (' + ranked.moonZodiac.fa + ')</span>' +
          '</div>' +

          '<div class="gem-reason-box" style="border-right-color:' + top.color + '">' +
            '<div><b style="color:#fde68a">✨ چرایی انتخاب امروز:</b> ' + reasonText + '</div>' +
            '<div style="margin-top:3px;color:#cbd5e1"><b>💎 اثر ارتعاشی:</b> ' + top.vibe + '</div>' +
            '<div style="margin-top:3px;color:#7dd3fc;font-size:0.73rem"><b>🖐️ دست و انگشت پیشنهادی:</b> ' + top.finger + '</div>' +
          '</div>' +

          '<div class="gem-duo-grid">' +
            '<div class="gem-mini-card">' +
              '<div style="color:#4ade80;font-weight:800">💍 نگین مکمل امروز:</div>' +
              '<div style="color:#fff;font-weight:700;margin-top:2px">' + sec.icon + ' ' + sec.short + '</div>' +
              '<div style="color:#94a3b8;font-size:0.66rem">' + secReason + '</div>' +
            '</div>' +
            '<div class="gem-mini-card">' +
              '<div style="color:#fca5a5;font-weight:800">⏸️ امروز استراحت کند:</div>' +
              '<div style="color:#fff;font-weight:700;margin-top:2px">' + avd.icon + ' ' + avd.short + '</div>' +
              '<div style="color:#94a3b8;font-size:0.66rem">کمترین هم‌فرکانسی با موج امروز</div>' +
            '</div>' +
          '</div>' +

          (tomorrowGem ? '<div style="font-size:0.72rem;color:#bae6fd;margin-bottom:8px">🌅 پیش‌نمایش نگین فردا: <b>' + tomorrowGem.icon + ' ' + tomorrowGem.short + '</b></div>' : '') +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;font-size:0.72rem;color:#cbd5e1"><span>حس امروزت با این نگین:</span>' +
            '<button class="gem-intent-btn" style="flex:0 0 auto;padding:6px 12px" onclick="window.logGemFeeling(event,' + top.id + ',\'charged\')">✨ شارژ</button>' +
            '<button class="gem-intent-btn" style="flex:0 0 auto;padding:6px 12px" onclick="window.logGemFeeling(event,' + top.id + ',\'neutral\')">〰️ خنثی</button>' +
            '<button class="gem-intent-btn" style="flex:0 0 auto;padding:6px 12px" onclick="window.logGemFeeling(event,' + top.id + ',\'drained\')">🪫 تخلیه</button>' +
            (feelStats.list.length >= 5 ? '<button class="gem-intent-btn" style="flex:0 0 auto;padding:6px 12px" onclick="window.askGemPattern(event)">🧙‍♂️ حافظه‌ی نگین‌ها (' + feelStats.list.length + ')</button>' : '<span style="color:#64748b">(' + feelStats.list.length + ' ثبت)</span>') +
          '</div>' +
          '<button id="gemAiAskBtn" class="gem-ai-btn" onclick="window.askGemAIOracle(event)">🔮 استخاره و تحلیل عمیق نگین امروز با هوش مصنوعی</button>' +
          '<div id="gemAiOutputBox" class="gem-ai-output"' + (aiOutputCache ? ' style="display:block"' : '') + '>' + aiOutputCache + '</div>' +
        '</div>' +
      '</div>';
  }

  return { update, GEMS };
})();
