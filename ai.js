// =========================================================================
// OLDMAN AI LAYER (ai.js) — تنها مسیر فراخوانی هوش مصنوعی در کل برنامه
// موتورها: Google Gemini / OpenRouter / Pollinations (فقط با انتخاب کاربر)
// تنظیمات در localStorage نگه داشته می‌شود و کلیدهای نسخه‌های قبلی
// (oldman_sage_* و oldman_prov / oldman_key) به‌صورت خودکار خوانده و
// هنگام ذخیره، برای سازگاری با بخش‌های قدیمی، هم‌زمان به‌روز می‌شوند.
// =========================================================================
window.OldmanAI = (function () {
  const KEYS = {
    provider: "oldman_sage_provider_v1",
    legacyProvider: "oldman_prov",
    geminiModel: "oldman_sage_gemini_model_v3",
    openRouterModel: "oldman_sage_openrouter_model_v1",
    geminiKey: "oldman_sage_gemini_key_v1",
    legacyGeminiKey: "oldman_sage_custom_api_key_v1",
    legacyKey: "oldman_key",
    openRouterKey: "oldman_sage_openrouter_key_v1"
  };

  const DEFAULTS = {
    provider: "gemini",
    geminiModel: "gemini-3.5-flash-lite",
    openRouterModel: "openai/gpt-4o-mini",
    pollinationsModel: "openai"
  };

  const PROVIDER_LABELS = {
    gemini: "Google Gemini",
    openrouter: "OpenRouter",
    pollinations: "Pollinations (ابری رایگان)"
  };

  function lsGet(key) {
    try { return (localStorage.getItem(key) || "").trim(); } catch (e) { return ""; }
  }

  function lsSet(key, value) {
    try {
      if (value) localStorage.setItem(key, value);
      else localStorage.removeItem(key);
    } catch (e) {}
  }

  function normalizeProvider(value) {
    const v = String(value || "").trim().toLowerCase();
    if (v === "openrouter" || v === "pollinations") return v;
    return "gemini";
  }

  function cleanModelName(value, fallback) {
    const v = String(value || "").trim().replace(/^models\//, "");
    return v || fallback;
  }

  // مدل‌های کند و کم‌سقف رایگان که به‌صورت خودکار به Flash-Lite سریع مهاجرت می‌کنند
  const SLOW_GEMINI_MODELS = ["gemini-3.6-flash", "gemini-3.8-flash", "gemini-3-flash", "gemini-2.5-flash", "gemini-2.5-pro"];
  function fastGeminiModel(model) {
    return SLOW_GEMINI_MODELS.includes(model) ? DEFAULTS.geminiModel : model;
  }

  function getSettings() {
    const embeddedKey = (typeof window !== "undefined" && window.EMBEDDED_GEMINI_KEY)
      ? String(window.EMBEDDED_GEMINI_KEY).trim()
      : "";
    return {
      provider: normalizeProvider(lsGet(KEYS.provider) || lsGet(KEYS.legacyProvider) || DEFAULTS.provider),
      geminiModel: fastGeminiModel(cleanModelName(lsGet(KEYS.geminiModel), DEFAULTS.geminiModel)),
      openRouterModel: cleanModelName(lsGet(KEYS.openRouterModel), DEFAULTS.openRouterModel),
      pollinationsModel: DEFAULTS.pollinationsModel,
      geminiKey: lsGet(KEYS.geminiKey) || lsGet(KEYS.legacyGeminiKey) || lsGet(KEYS.legacyKey) || embeddedKey,
      openRouterKey: lsGet(KEYS.openRouterKey)
    };
  }

  // partial می‌تواند هر زیرمجموعه‌ای از تنظیمات باشد؛ کلید خالی یعنی حذف کلید.
  function saveSettings(partial) {
    const next = Object.assign({}, getSettings(), partial || {});
    next.provider = normalizeProvider(next.provider);
    next.geminiModel = cleanModelName(next.geminiModel, DEFAULTS.geminiModel);
    next.openRouterModel = cleanModelName(next.openRouterModel, DEFAULTS.openRouterModel);
    next.geminiKey = String(next.geminiKey || "").trim();
    next.openRouterKey = String(next.openRouterKey || "").trim();

    lsSet(KEYS.provider, next.provider);
    lsSet(KEYS.legacyProvider, next.provider);
    lsSet(KEYS.geminiModel, next.geminiModel);
    lsSet(KEYS.openRouterModel, next.openRouterModel);
    lsSet(KEYS.geminiKey, next.geminiKey);
    lsSet(KEYS.legacyGeminiKey, next.geminiKey);
    lsSet(KEYS.legacyKey, next.geminiKey);
    lsSet(KEYS.openRouterKey, next.openRouterKey);

    // همگام‌سازی با حافظه‌ی داخلی core.js در صورت حضور
    if (typeof window !== "undefined" && window.setStore) {
      try {
        window.setStore("prov", next.provider);
        if (next.geminiKey) window.setStore("key", next.geminiKey);
      } catch (e) {}
    }
    return getSettings();
  }

  function activeModel(settings) {
    if (settings.provider === "openrouter") return settings.openRouterModel;
    if (settings.provider === "pollinations") return settings.pollinationsModel;
    return settings.geminiModel;
  }

  function describe(settings) {
    const s = settings || getSettings();
    return PROVIDER_LABELS[s.provider] + " • " + activeModel(s);
  }

  function hasKey(settings) {
    const s = settings || getSettings();
    if (s.provider === "pollinations") return true;
    if (s.provider === "openrouter") return Boolean(s.openRouterKey);
    return Boolean(s.geminiKey);
  }

  function noKeyMessage(provider) {
    if (provider === "openrouter") {
      return "کلید OpenRouter ذخیره نشده است. در تنظیمات هوش مصنوعی (داشبورد یا صفحه‌ی پیرمرد) کلید را وارد و ذخیره کن.";
    }
    return "کلید Gemini ذخیره نشده است. در تنظیمات هوش مصنوعی (داشبورد یا صفحه‌ی پیرمرد) کلید را وارد و ذخیره کن.";
  }

  // حذف مقدمه‌ی غیرفارسی احتمالی مدل، تا پاسخ مستقیم با متن فارسی شروع شود.
  function cleanPersian(rawText) {
    const txt = String(rawText || "").trim();
    if (!txt) return "";
    const lines = txt.split(/\r?\n/);
    const persianRegex = /[\u0600-\u06FF]/;
    const firstIdx = lines.findIndex(function (l) { return persianRegex.test(l); });
    if (firstIdx > 0 && !persianRegex.test(lines.slice(0, firstIdx).join("\n"))) {
      return lines.slice(firstIdx).join("\n").trim();
    }
    return txt;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(function () { controller.abort(); }, timeoutMs);
    try {
      return await fetch(url, Object.assign({}, options, { signal: controller.signal }));
    } finally {
      clearTimeout(timer);
    }
  }

  function httpError(label, status, bodyText) {
    const snippet = String(bodyText || "").replace(/\s+/g, " ").trim().slice(0, 160);
    return {
      ok: false,
      code: "http",
      status: status,
      error: "خطای " + label + " (" + status + ")" + (snippet ? ": " + snippet : "")
    };
  }

  async function callGemini(settings, opts) {
    const model = settings.geminiModel;
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) + ":generateContent";
    const body = {
      contents: [{ parts: [{ text: opts.prompt }] }],
      generationConfig: {
        temperature: opts.temperature,
        maxOutputTokens: opts.maxTokens
      }
    };
    if (opts.system) body.systemInstruction = { parts: [{ text: opts.system }] };

    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": settings.geminiKey
      },
      body: JSON.stringify(body)
    }, opts.timeoutMs);

    if (!res.ok) return httpError("Gemini (" + model + ")", res.status, await res.text().catch(function () { return ""; }));

    const data = await res.json().catch(function () { return null; });
    const parts = data && data.candidates && data.candidates[0] &&
      data.candidates[0].content && data.candidates[0].content.parts;
    const raw = Array.isArray(parts)
      ? parts.filter(function (p) { return p && !p.thought; })
          .map(function (p) { return p.text || ""; }).join("\n").trim()
      : "";
    const text = cleanPersian(raw);
    if (!text) return { ok: false, code: "empty", error: "پاسخ خالی از Gemini (" + model + ") دریافت شد." };
    return { ok: true, text: text, provider: "gemini", model: model, source: "Gemini • " + model };
  }

  async function callChatCompletions(settings, opts) {
    const isOpenRouter = settings.provider === "openrouter";
    const model = isOpenRouter ? settings.openRouterModel : settings.pollinationsModel;
    const url = isOpenRouter
      ? "https://openrouter.ai/api/v1/chat/completions"
      : "https://text.pollinations.ai/openai";

    const messages = [];
    if (opts.system) messages.push({ role: "system", content: opts.system });
    messages.push({ role: "user", content: opts.prompt });

    const headers = { "Content-Type": "application/json" };
    if (isOpenRouter) {
      headers["Authorization"] = "Bearer " + settings.openRouterKey;
      headers["HTTP-Referer"] = (typeof location !== "undefined" && location.origin)
        ? location.origin
        : "https://shahriark5-art.github.io";
      headers["X-Title"] = opts.title || "OLDMAN";
    }

    const payload = {
      model: model,
      messages: messages,
      temperature: opts.temperature,
      max_tokens: opts.maxTokens
    };
    if (!isOpenRouter) payload.seed = Date.now();

    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(payload)
    }, opts.timeoutMs);

    const label = isOpenRouter ? "OpenRouter" : "Pollinations";
    if (!res.ok) return httpError(label, res.status, await res.text().catch(function () { return ""; }));

    const data = await res.json().catch(function () { return null; });
    const raw = data && data.choices && data.choices[0] && data.choices[0].message
      ? String(data.choices[0].message.content || "").trim()
      : "";
    const text = cleanPersian(raw);
    if (!text) return { ok: false, code: "empty", error: "پاسخ خالی از " + label + " دریافت شد." };
    return {
      ok: true,
      text: text,
      provider: settings.provider,
      model: model,
      source: label + " • " + model
    };
  }

  // فراخوانی یکپارچه. خروجی همیشه یکی از این دو شکل است:
  //   { ok: true,  text, source, provider, model }
  //   { ok: false, error, code: "no-key" | "http" | "network" | "empty", status? }
  // هیچ فال‌بک خودکاری به موتور دیگر وجود ندارد؛ Pollinations فقط وقتی
  // استفاده می‌شود که کاربر خودش آن را در تنظیمات انتخاب کرده باشد.
  async function call(options) {
    const opts = Object.assign({
      system: "",
      prompt: "",
      temperature: 0.8,
      maxTokens: 4096,
      timeoutMs: 60000,
      title: "OLDMAN"
    }, options || {});
    opts.prompt = String(opts.prompt || opts.user || "");
    opts.system = String(opts.system || "");

    const settings = getSettings();
    if (!hasKey(settings)) {
      return { ok: false, code: "no-key", provider: settings.provider, error: noKeyMessage(settings.provider) };
    }

    // یک تلاش مجدد خودکار برای خطاهای گذرا (تایم‌اوت، شبکه، 429 و 5xx)
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const result = settings.provider === "gemini"
          ? await callGemini(settings, opts)
          : await callChatCompletions(settings, opts);
        const retryable = !result.ok && result.code === "http" &&
          (result.status === 429 || result.status >= 500);
        if (result.ok || !retryable || attempt === 1) return result;
      } catch (err) {
        if (attempt === 1) {
          const isTimeout = err && (err.name === "AbortError" || err.name === "TimeoutError");
      return {
        ok: false,
        code: "network",
        provider: settings.provider,
        error: isTimeout
          ? "پاسخ هوش مصنوعی بیش از حد طول کشید؛ اتصال اینترنت یا فیلترشکن را بررسی کن و دوباره تلاش کن."
          : "ارتباط با هوش مصنوعی برقرار نشد؛ اتصال اینترنت یا فیلترشکن را بررسی کن."
      };
        }
      }
      await new Promise(function (resolve) { setTimeout(resolve, 1500); });
    }
  }

  // فهرست مدل‌های متنی فعال Gemini برای کلید ذخیره‌شده (دکمه‌ی بررسی در پیرمرد)
  async function listGeminiModels() {
    const settings = getSettings();
    if (!settings.geminiKey) {
      return { ok: false, code: "no-key", error: noKeyMessage("gemini") };
    }
    try {
      const res = await fetchWithTimeout(
        "https://generativelanguage.googleapis.com/v1beta/models",
        { method: "GET", headers: { "x-goog-api-key": settings.geminiKey } },
        20000
      );
      if (!res.ok) return httpError("Gemini", res.status, await res.text().catch(function () { return ""; }));
      const data = await res.json().catch(function () { return null; });
      const models = (data && Array.isArray(data.models) ? data.models : [])
        .filter(function (m) {
          return Array.isArray(m.supportedGenerationMethods) &&
            m.supportedGenerationMethods.includes("generateContent");
        })
        .map(function (m) { return String(m.name || "").replace(/^models\//, ""); })
        .filter(function (name) {
          const lower = name.toLowerCase();
          return Boolean(name) &&
            !lower.includes("tts") && !lower.includes("audio") &&
            !lower.includes("imagen") && !lower.includes("veo") &&
            !lower.includes("live") && !lower.includes("embedding");
        });
      return { ok: true, models: models };
    } catch (err) {
      return { ok: false, code: "network", error: "ارتباط با سرور گوگل برقرار نشد." };
    }
  }

  return {
    DEFAULTS: DEFAULTS,
    PROVIDER_LABELS: PROVIDER_LABELS,
    getSettings: getSettings,
    saveSettings: saveSettings,
    describe: describe,
    hasKey: hasKey,
    call: call,
    listGeminiModels: listGeminiModels,
    cleanPersian: cleanPersian,
    escapeHtml: escapeHtml
  };
})();
