// =========================================================================
// KOMAX OFFLINE VAULT (IndexedDB + Image Compression + Cloud Sync Flags)
// =========================================================================
(function () {
  const DB_NAME = "OLDMAN_KOMAX_VAULT_V1";
  const DB_VERSION = 1;
  const STORE_JOURNEYS = "journeys";
  const STORE_MEDIA = "media";

  let dbPromise = null;

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (ev) => {
        const db = ev.target.result;
        if (!db.objectStoreNames.contains(STORE_JOURNEYS)) {
          const jStore = db.createObjectStore(STORE_JOURNEYS, { keyPath: "id" });
          jStore.createIndex("status", "status", { unique: false });
          jStore.createIndex("startedAt", "startedAt", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_MEDIA)) {
          const mStore = db.createObjectStore(STORE_MEDIA, { keyPath: "id" });
          mStore.createIndex("journeyId", "journeyId", { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
    });
    return dbPromise;
  }

  async function saveJourney(journey) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_JOURNEYS, "readwrite");
      journey.updatedAt = Date.now();
      tx.objectStore(STORE_JOURNEYS).put(journey);
      tx.oncomplete = () => resolve(journey);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getAllJourneys() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_JOURNEYS, "readonly");
      const req = tx.objectStore(STORE_JOURNEYS).getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? req.result : [];
        list.sort((a, b) => (b.startedAt || 0) - (a.startedAt || 0));
        resolve(list);
      };
      req.onerror = () => reject(req.error);
    });
  }

  async function getActiveJourney() {
    const all = await getAllJourneys();
    return all.find((j) => j.status === "active") || null;
  }

  async function getArchivedJourneys() {
    const all = await getAllJourneys();
    return all.filter((j) => j.status !== "active");
  }

  async function saveMedia(mediaObj) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, "readwrite");
      tx.objectStore(STORE_MEDIA).put(mediaObj);
      tx.oncomplete = () => resolve(mediaObj);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getMediaById(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, "readonly");
      const req = tx.objectStore(STORE_MEDIA).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function getMediaByJourney(journeyId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, "readonly");
      const idx = tx.objectStore(STORE_MEDIA).index("journeyId");
      const req = idx.getAll(journeyId);
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteMedia(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_MEDIA, "readwrite");
      tx.objectStore(STORE_MEDIA).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }

  // فشرده‌سازی هوشمند عکس برای ذخیره‌ی سریع در گوشی و آپلود بی‌دردسر در گوگل درایو
  function compressImageFile(file, maxDimension = 1280, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("خطا در خواندن فایل عکس"));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error("فرمت تصویر پشتیبانی نمی‌شود"));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDimension || h > maxDimension) {
            if (w >= h) {
              h = Math.round((h * maxDimension) / w);
              w = maxDimension;
            } else {
              w = Math.round((w * maxDimension) / h);
              h = maxDimension;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          const sizeKB = Math.round((dataUrl.length * 3) / 4 / 1024);
          resolve({ dataUrl, width: w, height: h, sizeKB });
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // انتقال خودکار داده‌های نسخه‌ی اول (localStorage) به IndexedDB بدون از دست رفتن اطلاعات
  async function migrateLegacyIfNeeded() {
    if (localStorage.getItem("oldman_komax_migrated_idb_v1")) return;
    try {
      const rawAct = localStorage.getItem("oldman_komax_active_v1");
      if (rawAct) {
        const j = JSON.parse(rawAct);
        if (j && j.id) {
          j.status = "active";
          j.logs = Array.isArray(j.logs) ? j.logs : [];
          j.aiChats = Array.isArray(j.aiChats) ? j.aiChats : [];
          await saveJourney(j);
        }
      }
      const rawArc = localStorage.getItem("oldman_komax_archive_v1");
      if (rawArc) {
        const list = JSON.parse(rawArc);
        if (Array.isArray(list)) {
          for (const item of list) {
            if (item && item.id) {
              item.status = "archived";
              item.logs = Array.isArray(item.logs) ? item.logs : [];
              item.aiChats = Array.isArray(item.aiChats) ? item.aiChats : [];
              await saveJourney(item);
            }
          }
        }
      }
      localStorage.setItem("oldman_komax_migrated_idb_v1", "1");
    } catch (e) {}
  }

  window.KomaxDB = {
    openDB,
    saveJourney,
    getAllJourneys,
    getActiveJourney,
    getArchivedJourneys,
    saveMedia,
    getMediaById,
    getMediaByJourney,
    deleteMedia,
    compressImageFile,
    migrateLegacyIfNeeded
  };
})();
