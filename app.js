const STORAGE_KEY = "kaloriku_ai_state_v1";

const DEFAULT_FOODS = [
  { id: "nasi-putih", name: "Nasi Putih (1 centong / 100g)", cal: 130, p: 2.7, c: 28.0, f: 0.3, baseGrams: 100 },
  { id: "nasi-merah", name: "Nasi Merah (100g)", cal: 111, p: 2.6, c: 23.0, f: 0.9, baseGrams: 100 },
  { id: "dada-ayam-rebus", name: "Dada Ayam Tanpa Kulit Rebus/Panggang (100g)", cal: 165, p: 31.0, c: 0.0, f: 3.6, baseGrams: 100 },
  { id: "ayam-goreng-potong", name: "Ayam Goreng Potong (1 potong / ~85g)", cal: 215, p: 19.0, c: 4.5, f: 13.0, baseGrams: 85 },
  { id: "telur-rebus", name: "Telur Ayam Rebus (1 butir / ~50g)", cal: 78, p: 6.3, c: 0.6, f: 5.3, baseGrams: 50 },
  { id: "telur-dadar", name: "Telur Dadar (1 butir / ~60g)", cal: 115, p: 6.8, c: 1.0, f: 9.0, baseGrams: 60 },
  { id: "tempe-goreng", name: "Tempe Goreng (1 potong / ~40g)", cal: 75, p: 5.2, c: 4.0, f: 4.5, baseGrams: 40 },
  { id: "tempe-kukus", name: "Tempe Kukus/Bumbu Kuning (100g)", cal: 193, p: 19.0, c: 9.4, f: 10.8, baseGrams: 100 },
  { id: "tahu-putih", name: "Tahu Putih (1 potong / ~60g)", cal: 52, p: 5.0, c: 1.2, f: 3.0, baseGrams: 60 },
  { id: "ikan-nila", name: "Ikan Nila Bakar/Kukus (100g)", cal: 128, p: 26.0, c: 0.0, f: 2.7, baseGrams: 100 },
  { id: "ikan-gurame", name: "Ikan Gurame (100g)", cal: 145, p: 20.0, c: 0.0, f: 6.8, baseGrams: 100 },
  { id: "sayur-bayam", name: "Sayur Bening Bayam (1 mangkuk / 150g)", cal: 42, p: 2.8, c: 7.5, f: 0.4, baseGrams: 150 },
  { id: "capcay-kuah", name: "Capcay Sayur Kuah (1 porsi / 180g)", cal: 125, p: 5.5, c: 14.0, f: 5.0, baseGrams: 180 },
  { id: "pisang-ambon", name: "Pisang Ambon (1 buah / ~100g)", cal: 89, p: 1.1, c: 22.8, f: 0.3, baseGrams: 100 },
  { id: "apel-merah", name: "Apel Merah (1 buah / ~140g)", cal: 73, p: 0.4, c: 19.3, f: 0.2, baseGrams: 140 },
  { id: "pepaya", name: "Pepaya Potong (150g)", cal: 65, p: 0.7, c: 16.2, f: 0.4, baseGrams: 150 },
  { id: "susu-uht-lowfat", name: "Susu UHT Low Fat (200ml)", cal: 95, p: 6.5, c: 10.0, f: 2.5, baseGrams: 200 },
  { id: "kopi-hitam-tanpa-gula", name: "Kopi Hitam Tanpa Gula (200ml)", cal: 5, p: 0.3, c: 0.8, f: 0.0, baseGrams: 200 },
  { id: "teh-manis-hangat", name: "Teh Manis Hangat (1 gelas / 200ml)", cal: 75, p: 0.1, c: 19.0, f: 0.0, baseGrams: 200 },
  { id: "roti-gandum", name: "Roti Gandum Utuh (1 lembar / ~35g)", cal: 88, p: 3.6, c: 15.5, f: 1.2, baseGrams: 35 },
  { id: "oatmeal", name: "Oatmeal / Rolled Oats (40g kering)", cal: 152, p: 5.3, c: 26.5, f: 2.7, baseGrams: 40 },
  { id: "perkedel-kentang", name: "Perkedel Kentang (1 biji / ~35g)", cal: 68, p: 1.2, c: 8.5, f: 3.3, baseGrams: 35 },
  { id: "tahu-sumedang", name: "Tahu Sumedang Goreng (1 buah / ~30g)", cal: 58, p: 3.5, c: 2.0, f: 4.0, baseGrams: 30 }
];

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDefaultMealByHour() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return "pagi";
  if (h >= 11 && h < 16) return "siang";
  if (h >= 16 && h < 22) return "sore";
  return "camilan";
}

function createDefaultState() {
  const today = getTodayKey();
  return {
    theme: "light",
    targetCalories: 1600,
    geminiApiKey: "",
    appsScriptUrl: "",
    telegramBotToken: "",
    telegramChatId: "",
    waterTargetMl: 2000,
    customFoods: [],
    weightGoal: {
      startWeight: null,
      targetWeight: null,
      weeks: 8,
      dailyDeficit: 500
    },
    reminders: {
      enabled: true,
      times: ["07:30", "12:30", "18:30"]
    },
    dailyLogs: {
      [today]: {
        meals: [],
        waterMl: 0,
        steps: 0,
        actualWeight: null
      }
    }
  };
}

let state = loadState();
let currentMealTime = getDefaultMealByHour();
let measureMode = "portion";
let selectedPortion = 1;
let selectedFoodId = DEFAULT_FOODS[0].id;
let lastAiResult = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    const merged = {
      ...def,
      ...parsed,
      weightGoal: { ...def.weightGoal, ...(parsed.weightGoal || {}) },
      reminders: { ...def.reminders, ...(parsed.reminders || {}) },
      dailyLogs: parsed.dailyLogs || {}
    };
    const today = getTodayKey();
    if (!merged.dailyLogs[today]) {
      merged.dailyLogs[today] = { meals: [], waterMl: 0, steps: 0, actualWeight: null };
    }
    return merged;
  } catch (e) {
    return createDefaultState();
  }
}

function saveState() {
  const today = getTodayKey();
  if (!state.dailyLogs[today]) {
    state.dailyLogs[today] = { meals: [], waterMl: 0, steps: 0, actualWeight: null };
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getTodayLog() {
  const today = getTodayKey();
  if (!state.dailyLogs[today]) {
    state.dailyLogs[today] = { meals: [], waterMl: 0, steps: 0, actualWeight: null };
  }
  return state.dailyLogs[today];
}

function getAllFoods() {
  return [...state.customFoods, ...DEFAULT_FOODS];
}

function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const colors = {
    success: "bg-emerald-600 text-white border-emerald-500",
    error: "bg-rose-600 text-white border-rose-500",
    info: "bg-slate-800 text-white border-slate-700"
  };
  const el = document.createElement("div");
  el.className = `${colors[type] || colors.info} border rounded-2xl px-4 py-2.5 text-xs font-bold shadow-xl pointer-events-auto transition-all`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 250);
  }, 2600);
}

function openModal(htmlContent) {
  const overlay = document.getElementById("modal-overlay");
  const content = document.getElementById("modal-content");
  content.innerHTML = htmlContent;
  overlay.classList.remove("hidden");
  overlay.classList.add("flex");
}

function closeModal() {
  const overlay = document.getElementById("modal-overlay");
  overlay.classList.add("hidden");
  overlay.classList.remove("flex");
}

function applyTheme() {
  const root = document.documentElement;
  const icon = document.getElementById("theme-toggle-icon");
  if (state.theme === "dark") {
    root.classList.add("dark");
    if (icon) icon.className = "fa-solid fa-sun text-sm text-amber-300";
  } else {
    root.classList.remove("dark");
    if (icon) icon.className = "fa-solid fa-moon text-sm";
  }
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
}

function selectMealTime(meal) {
  currentMealTime = meal;
  document.querySelectorAll(".meal-btn").forEach((btn) => {
    const active = btn.dataset.meal === meal;
    btn.classList.toggle("bg-white", active);
    btn.classList.toggle("dark:bg-slate-700", active);
    btn.classList.toggle("text-emerald-700", active);
    btn.classList.toggle("dark:text-emerald-300", active);
    btn.classList.toggle("shadow-sm", active);
  });
  const hint = document.getElementById("meal-time-hint");
  const labels = { pagi: "Sarapan Pagi", siang: "Makan Siang", sore: "Makan Sore/Malam", camilan: "Camilan" };
  if (hint) hint.textContent = labels[meal] || "Otomatis sesuai jam";
}

function switchInputTab(tab) {
  const isDropdown = tab === "dropdown";
  document.getElementById("panel-dropdown").classList.toggle("hidden", !isDropdown);
  document.getElementById("panel-ai").classList.toggle("hidden", isDropdown);

  const btnDrop = document.getElementById("tab-btn-dropdown");
  const btnAi = document.getElementById("tab-btn-ai");

  if (isDropdown) {
    btnDrop.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm";
    btnAi.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white";
  } else {
    btnAi.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-sm";
    btnDrop.className = "py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white";
  }
}

function renderSearchableMenuList(query = "") {
  const listEl = document.getElementById("searchable-menu-list");
  const badgeEl = document.getElementById("menu-count-badge");
  const foods = getAllFoods();
  if (badgeEl) badgeEl.textContent = `${foods.length} menu tersedia`;

  const q = query.trim().toLowerCase();
  const filtered = q ? foods.filter((f) => f.name.toLowerCase().includes(q)) : foods;

  if (!filtered.length) {
    listEl.innerHTML = `<div class="p-3 text-xs text-slate-500 dark:text-slate-400 text-center">Menu tidak ditemukan. Klik "Menu Baru + AI" untuk menambahkan.</div>`;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (f) => `
      <button type="button" onclick="chooseFoodFromSearch('${f.id}')" class="w-full text-left px-3.5 py-2.5 hover:bg-emerald-50 dark:hover:bg-slate-700/70 transition flex items-center justify-between gap-2">
        <div class="min-w-0">
          <p class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(f.name)}</p>
          <p class="text-[10px] text-slate-500 dark:text-slate-400">P: ${f.p}g • K: ${f.c}g • L: ${f.f}g (${f.baseGrams || 100}g)</p>
        </div>
        <span class="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">${f.cal} kkal</span>
      </button>`
    )
    .join("");
}

function openSearchDropdown() {
  const input = document.getElementById("food-search-input");
  renderSearchableMenuList(input ? input.value : "");
  document.getElementById("searchable-menu-list").classList.remove("hidden");
}

function filterSearchableMenu(val) {
  const clearBtn = document.getElementById("btn-clear-search");
  if (clearBtn) clearBtn.classList.toggle("hidden", !val);
  renderSearchableMenuList(val);
  document.getElementById("searchable-menu-list").classList.remove("hidden");
}

function clearSearchInput() {
  const input = document.getElementById("food-search-input");
  if (input) {
    input.value = "";
    input.focus();
  }
  const clearBtn = document.getElementById("btn-clear-search");
  if (clearBtn) clearBtn.classList.add("hidden");
  renderSearchableMenuList("");
}

function chooseFoodFromSearch(id) {
  const food = getAllFoods().find((item) => item.id === id);
  if (!food) return;
  selectedFoodId = food.id;
  const input = document.getElementById("food-search-input");
  if (input) input.value = food.name;
  const clearBtn = document.getElementById("btn-clear-search");
  if (clearBtn) clearBtn.classList.remove("hidden");
  document.getElementById("searchable-menu-list").classList.add("hidden");
  updateFoodPreview();
}

function setMeasureMode(mode) {
  measureMode = mode;
  const isPortion = mode === "portion";
  document.getElementById("portion-control-group").classList.toggle("hidden", !isPortion);
  document.getElementById("gram-control-group").classList.toggle("hidden", isPortion);

  const btnP = document.getElementById("unit-mode-portion");
  const btnG = document.getElementById("unit-mode-gram");
  if (isPortion) {
    btnP.className = "px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm transition";
    btnG.className = "px-2.5 py-1 rounded-lg text-slate-500 dark:text-slate-400 transition";
  } else {
    btnG.className = "px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 text-emerald-700 dark:text-emerald-300 shadow-sm transition";
    btnP.className = "px-2.5 py-1 rounded-lg text-slate-500 dark:text-slate-400 transition";
  }
  updateFoodPreview();
}

function selectPortion(val) {
  selectedPortion = Number(val) || 1;
  const customInput = document.getElementById("custom-portion-input");
  if (customInput) customInput.value = selectedPortion;
  document.querySelectorAll(".portion-btn").forEach((btn) => {
    const active = Number(btn.dataset.portion) === selectedPortion;
    btn.classList.toggle("border-emerald-500", active);
    btn.classList.toggle("bg-emerald-50", active);
    btn.classList.toggle("dark:bg-emerald-950", active);
    btn.classList.toggle("text-emerald-700", active);
    btn.classList.toggle("dark:text-emerald-300", active);
  });
  updateFoodPreview();
}

function handleCustomPortionInput(val) {
  const num = parseFloat(val);
  selectedPortion = num > 0 ? num : 0.1;
  document.querySelectorAll(".portion-btn").forEach((btn) => {
    btn.classList.remove("border-emerald-500", "bg-emerald-50", "dark:bg-emerald-950", "text-emerald-700", "dark:text-emerald-300");
  });
  updateFoodPreview();
}

function handleCustomGramInput() {
  updateFoodPreview();
}

function getCalculatedNutrition(food) {
  const baseGrams = food.baseGrams || 100;
  let multiplier = selectedPortion;
  let labelSuffix = `${selectedPortion}x porsi`;

  if (measureMode === "gram") {
    const grams = parseFloat(document.getElementById("custom-gram-input")?.value) || 0;
    multiplier = grams / baseGrams;
    labelSuffix = `${grams}g`;
  }

  return {
    cal: Math.round(food.cal * multiplier),
    p: Number((food.p * multiplier).toFixed(1)),
    c: Number((food.c * multiplier).toFixed(1)),
    f: Number((food.f * multiplier).toFixed(1)),
    labelSuffix
  };
}

function updateFoodPreview() {
  const food = getAllFoods().find((item) => item.id === selectedFoodId) || DEFAULT_FOODS[0];
  const baseGrams = food.baseGrams || 100;
  const hintEl = document.getElementById("base-gram-hint");
  if (hintEl) hintEl.textContent = `Acuan: ${baseGrams}g/porsi`;

  const calc = getCalculatedNutrition(food);
  document.getElementById("preview-food-name").textContent = `${food.name} (${calc.labelSuffix})`;
  document.getElementById("preview-food-macros").textContent = `P: ${calc.p}g • K: ${calc.c}g • L: ${calc.f}g`;
  document.getElementById("preview-food-cal").textContent = calc.cal;

  const isCustom = state.customFoods.some((cf) => cf.id === food.id);
  document.getElementById("preview-custom-tag").classList.toggle("hidden", !isCustom);
}

function addDropdownFood() {
  const food = getAllFoods().find((item) => item.id === selectedFoodId) || DEFAULT_FOODS[0];
  const calc = getCalculatedNutrition(food);
  const log = getTodayLog();

  log.meals.push({
    id: "m_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
    mealTime: currentMealTime,
    name: `${food.name} (${calc.labelSuffix})`,
    cal: calc.cal,
    p: calc.p,
    c: calc.c,
    f: calc.f,
    source: "menu",
    timestamp: new Date().toISOString()
  });

  saveState();
  renderAll();
  showToast(`Ditambahkan: ${food.name} (${calc.cal} kkal)`, "success");
}

async function analyzeFoodWithGemini() {
  const desc = document.getElementById("ai-food-input")?.value.trim();
  if (!desc) {
    showToast("Tulis deskripsi makanan terlebih dahulu.", "error");
    return;
  }
  if (!state.geminiApiKey) {
    showToast("Isi Gemini API Key dulu di menu Pengaturan (ikon slider).", "error");
    openSettingsModal();
    return;
  }

  const btn = document.getElementById("btn-analyze-ai");
  const originalText = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Menghitung gizi...</span>`;

  try {
    const prompt = `Hitung estimasi nutrisi untuk makanan/minuman berikut: "${desc}".
Balas HANYA dalam format JSON valid tanpa markdown backtick dengan struktur:
{"name":"nama ringkas makanan","cal":angka_kalori_bulat,"p":angka_protein_gram,"c":angka_karbo_gram,"f":angka_lemak_gram,"note":"catatan singkat"}`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.geminiApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }]
        })
      }
    );

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || "Gagal menghubungi Gemini API");

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("Format respons AI tidak terbaca");

    const parsed = JSON.parse(jsonMatch[0]);
    lastAiResult = {
      name: parsed.name || desc,
      cal: Math.round(Number(parsed.cal) || 0),
      p: Number(Number(parsed.p || 0).toFixed(1)),
      c: Number(Number(parsed.c || 0).toFixed(1)),
      f: Number(Number(parsed.f || 0).toFixed(1)),
      note: parsed.note || ""
    };

    document.getElementById("ai-result-name").textContent = lastAiResult.name;
    document.getElementById("ai-result-cal").textContent = `${lastAiResult.cal} kkal`;
    document.getElementById("ai-result-macros").textContent = `P: ${lastAiResult.p}g • K: ${lastAiResult.c}g • L: ${lastAiResult.f}g${lastAiResult.note ? " — " + lastAiResult.note : ""}`;
    document.getElementById("ai-result-card").classList.remove("hidden");
  } catch (err) {
    showToast(`Error AI: ${err.message}`, "error");
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

function saveAiResultToLog() {
  if (!lastAiResult) return;
  const log = getTodayLog();
  log.meals.push({
    id: "m_" + Date.now(),
    mealTime: currentMealTime,
    name: lastAiResult.name,
    cal: lastAiResult.cal,
    p: lastAiResult.p,
    c: lastAiResult.c,
    f: lastAiResult.f,
    source: "ai",
    timestamp: new Date().toISOString()
  });
  saveState();
  renderAll();
  document.getElementById("ai-result-card").classList.add("hidden");
  document.getElementById("ai-food-input").value = "";
  lastAiResult = null;
  showToast("Hasil analisis AI disimpan ke catatan hari ini.", "success");
}

function openAddCustomMenuModal() {
  openModal(`
    <h3 class="text-base font-extrabold text-slate-800 dark:text-white mb-1">Tambah Menu Kustom</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Simpan menu favorit Anda ke daftar pencarian cepat.</p>
    <div class="space-y-2.5 text-xs">
      <div>
        <label class="font-bold block mb-1">Nama Menu</label>
        <input id="cm-name" type="text" placeholder="Contoh: Nasi Pecel Ayam Kampung" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold">
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="font-bold block mb-1">Kalori (kkal)</label>
          <input id="cm-cal" type="number" min="0" placeholder="350" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold">
        </div>
        <div>
          <label class="font-bold block mb-1">Berat Acuan (g)</label>
          <input id="cm-grams" type="number" min="1" value="100" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-semibold">
        </div>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div>
          <label class="font-bold block mb-1">Protein (g)</label>
          <input id="cm-p" type="number" step="0.1" min="0" value="0" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 font-semibold">
        </div>
        <div>
          <label class="font-bold block mb-1">Karbo (g)</label>
          <input id="cm-c" type="number" step="0.1" min="0" value="0" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 font-semibold">
        </div>
        <div>
          <label class="font-bold block mb-1">Lemak (g)</label>
          <input id="cm-f" type="number" step="0.1" min="0" value="0" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 font-semibold">
        </div>
      </div>
    </div>
    <div class="flex gap-2 mt-4">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Batal</button>
      <button type="button" onclick="saveCustomMenu()" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Simpan Menu</button>
    </div>
  `);
}

function saveCustomMenu() {
  const name = document.getElementById("cm-name")?.value.trim();
  const cal = Math.round(parseFloat(document.getElementById("cm-cal")?.value) || 0);
  const baseGrams = Math.max(1, parseFloat(document.getElementById("cm-grams")?.value) || 100);
  const p = Number((parseFloat(document.getElementById("cm-p")?.value) || 0).toFixed(1));
  const c = Number((parseFloat(document.getElementById("cm-c")?.value) || 0).toFixed(1));
  const f = Number((parseFloat(document.getElementById("cm-f")?.value) || 0).toFixed(1));

  if (!name || cal <= 0) {
    showToast("Isi nama menu dan kalori yang valid.", "error");
    return;
  }

  const newFood = {
    id: "custom_" + Date.now(),
    name,
    cal,
    p,
    c,
    f,
    baseGrams
  };
  state.customFoods.unshift(newFood);
  selectedFoodId = newFood.id;
  saveState();
  closeModal();
  renderSearchableMenuList("");
  const searchInput = document.getElementById("food-search-input");
  if (searchInput) searchInput.value = newFood.name;
  updateFoodPreview();
  showToast(`Menu "${name}" berhasil ditambahkan.`, "success");
}

function addWaterIntake(deltaMl) {
  const log = getTodayLog();
  log.waterMl = Math.max(0, (log.waterMl || 0) + Number(deltaMl || 0));
  saveState();
  renderWaterAndSteps();
}

function submitCustomWaterInput() {
  const input = document.getElementById("custom-water-input");
  const ml = parseFloat(input?.value);
  if (!ml || ml <= 0) {
    showToast("Masukkan jumlah ml air yang valid.", "error");
    return;
  }
  addWaterIntake(ml);
  input.value = "";
  showToast(`+${ml} ml air putih dicatat.`, "success");
}

function openWaterTargetModal() {
  openModal(`
    <h3 class="text-base font-extrabold text-slate-800 dark:text-white mb-1">Target Asupan Air Putih</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Atur target harian dalam mililiter (ml).</p>
    <input id="wt-input" type="number" min="500" step="100" value="${state.waterTargetMl || 2000}" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-bold mb-4">
    <div class="flex gap-2">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Batal</button>
      <button type="button" onclick="saveWaterTarget()" class="flex-1 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold">Simpan</button>
    </div>
  `);
}

function saveWaterTarget() {
  const val = parseFloat(document.getElementById("wt-input")?.value);
  if (!val || val < 500) {
    showToast("Target minimal 500 ml.", "error");
    return;
  }
  state.waterTargetMl = Math.round(val);
  saveState();
  closeModal();
  renderWaterAndSteps();
  showToast("Target air putih diperbarui.", "success");
}

function saveSmartwatchSteps() {
  const input = document.getElementById("smartwatch-steps-input");
  const steps = Math.max(0, Math.round(parseFloat(input?.value) || 0));
  const log = getTodayLog();
  log.steps = steps;
  saveState();
  renderWaterAndSteps();
  showToast(`Langkah tersimpan: ${steps.toLocaleString("id-ID")} langkah.`, "success");
}

function renderWaterAndSteps() {
  const log = getTodayLog();
  const water = log.waterMl || 0;
  const target = state.waterTargetMl || 2000;
  const pct = Math.min(100, Math.round((water / target) * 100));
  const glasses = (water / 250).toFixed(1).replace(/\.0$/, "");
  const targetGlasses = Math.round(target / 250);

  document.getElementById("water-current-ml").textContent = water.toLocaleString("id-ID");
  document.getElementById("water-target-ml").textContent = target.toLocaleString("id-ID");
  document.getElementById("water-progress-bar").style.width = `${pct}%`;
  document.getElementById("water-status-badge").textContent = `${pct}% tercapai`;
  document.getElementById("water-glasses-label").textContent = `${glasses} / ${targetGlasses} gelas`;

  const steps = log.steps || 0;
  const burnedKcal = Math.round(steps * 0.04);
  const distanceKm = (steps * 0.00075).toFixed(1);
  document.getElementById("steps-count-display").innerHTML = `${steps.toLocaleString("id-ID")} <span class="text-xs font-medium text-slate-400">langkah</span>`;
  document.getElementById("steps-burn-summary").textContent = `Terbakar: ${burnedKcal.toLocaleString("id-ID")} kkal`;
  document.getElementById("steps-distance-label").textContent = `≈ ${distanceKm} km`;
}

function openDailyWeightModal() {
  const log = getTodayLog();
  openModal(`
    <h3 class="text-base font-extrabold text-slate-800 dark:text-white mb-1">Catat Timbangan BB Hari Ini</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Masukkan berat badan aktual Anda hari ini (kg).</p>
    <input id="dw-input" type="number" step="0.1" min="20" max="300" value="${log.actualWeight ?? ""}" placeholder="Contoh: 68.5" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-sm font-bold mb-4">
    <div class="flex gap-2">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Batal</button>
      <button type="button" onclick="saveDailyWeight()" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Simpan BB</button>
    </div>
  `);
}

function saveDailyWeight() {
  const val = parseFloat(document.getElementById("dw-input")?.value);
  if (!val || val < 20 || val > 300) {
    showToast("Masukkan berat badan yang valid (20 - 300 kg).", "error");
    return;
  }
  const log = getTodayLog();
  log.actualWeight = Number(val.toFixed(1));
  if (!state.weightGoal.startWeight) {
    state.weightGoal.startWeight = log.actualWeight;
  }
  saveState();
  closeModal();
  renderWeightSummary();
  showToast(`Timbangan hari ini disimpan: ${log.actualWeight} kg`, "success");
}

function openWeightGoalModal() {
  const wg = state.weightGoal;
  openModal(`
    <h3 class="text-base font-extrabold text-slate-800 dark:text-white mb-1">Target Berat Badan & Kalori</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Atur target harian dan rencana perubahan berat badan.</p>
    <div class="space-y-2.5 text-xs">
      <div>
        <label class="font-bold block mb-1">Target Kalori Harian (kkal)</label>
        <input id="wg-target-cal" type="number" min="800" max="6000" step="50" value="${state.targetCalories || 1600}" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-bold">
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="font-bold block mb-1">BB Awal (kg)</label>
          <input id="wg-start" type="number" step="0.1" value="${wg.startWeight ?? ""}" placeholder="70.0" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-bold">
        </div>
        <div>
          <label class="font-bold block mb-1">BB Target (kg)</label>
          <input id="wg-end" type="number" step="0.1" value="${wg.targetWeight ?? ""}" placeholder="65.0" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-bold">
        </div>
      </div>
      <div>
        <label class="font-bold block mb-1">Durasi Target (Minggu)</label>
        <input id="wg-weeks" type="number" min="1" max="104" value="${wg.weeks || 8}" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-bold">
      </div>
    </div>
    <div class="flex gap-2 mt-4">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Batal</button>
      <button type="button" onclick="saveWeightGoal()" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Simpan Target</button>
    </div>
  `);
}

function saveWeightGoal() {
  const targetCal = Math.round(parseFloat(document.getElementById("wg-target-cal")?.value) || 1600);
  const startW = parseFloat(document.getElementById("wg-start")?.value);
  const endW = parseFloat(document.getElementById("wg-end")?.value);
  const weeks = Math.max(1, parseInt(document.getElementById("wg-weeks")?.value, 10) || 8);

  state.targetCalories = targetCal;
  state.weightGoal.startWeight = isNaN(startW) ? null : Number(startW.toFixed(1));
  state.weightGoal.targetWeight = isNaN(endW) ? null : Number(endW.toFixed(1));
  state.weightGoal.weeks = weeks;

  saveState();
  closeModal();
  renderAll();
  showToast("Target kalori & BB diperbarui.", "success");
}

function renderWeightSummary() {
  const log = getTodayLog();
  const wg = state.weightGoal;
  const estEl = document.getElementById("dashboard-est-weight");
  const actEl = document.getElementById("dashboard-actual-weight");
  const banner = document.getElementById("weight-goal-banner");

  actEl.textContent = log.actualWeight != null ? `Timbangan: ${log.actualWeight} kg` : "Timbangan: Belum diisi";

  if (wg.startWeight != null && wg.targetWeight != null && wg.weeks > 0) {
    const diff = wg.targetWeight - wg.startWeight;
    const perWeek = diff / wg.weeks;
    const estToday = Number((wg.startWeight + perWeek / 7).toFixed(1));
    estEl.textContent = `Est: ${estToday} kg`;

    banner.classList.remove("hidden");
    document.getElementById("weight-goal-summary-title").textContent = `Target: ${wg.startWeight}kg → ${wg.targetWeight}kg (${wg.weeks} mgg)`;
    const weeklyStr = `${perWeek >= 0 ? "+" : ""}${perWeek.toFixed(2)} kg/minggu`;
    document.getElementById("weight-goal-summary-sub").textContent = `Target ${state.targetCalories.toLocaleString("id-ID")} kkal/hari • Estimasi ${weeklyStr}`;
  } else if (log.actualWeight != null) {
    estEl.textContent = `Est: ${log.actualWeight} kg`;
    banner.classList.add("hidden");
  } else {
    estEl.textContent = "Est: - kg";
    banner.classList.add("hidden");
  }
}

function renderCalorieDashboard() {
  const log = getTodayLog();
  const totalCal = log.meals.reduce((acc, m) => acc + (Number(m.cal) || 0), 0);
  const totalP = log.meals.reduce((acc, m) => acc + (Number(m.p) || 0), 0);
  const totalC = log.meals.reduce((acc, m) => acc + (Number(m.c) || 0), 0);
  const totalF = log.meals.reduce((acc, m) => acc + (Number(m.f) || 0), 0);

  const target = state.targetCalories || 1600;
  const remaining = target - totalCal;
  const pct = Math.min(100, Math.max(0, Math.round((totalCal / target) * 100)));

  document.getElementById("target-calories-display").textContent = `${target.toLocaleString("id-ID")} kkal`;
  document.getElementById("consumed-calories").textContent = totalCal.toLocaleString("id-ID");
  document.getElementById("remaining-calories").textContent = Math.abs(remaining).toLocaleString("id-ID");

  const remLabel = document.getElementById("remaining-calories").previousElementSibling;
  const statusText = document.getElementById("calorie-status-text");
  const bar = document.getElementById("calorie-progress-bar");

  if (remaining >= 0) {
    if (remLabel) remLabel.textContent = "Sisa Kuota Kalori";
    statusText.textContent = pct > 85 ? "Mendekati batas target" : "Aman terkendali";
    bar.className = "bg-gradient-to-r from-emerald-300 to-lime-300 h-full rounded-full transition-all duration-500";
  } else {
    if (remLabel) remLabel.textContent = "Kelebihan Kalori";
    statusText.textContent = `Lewat ${Math.abs(remaining).toLocaleString("id-ID")} kkal`;
    bar.className = "bg-gradient-to-r from-amber-400 to-rose-500 h-full rounded-full transition-all duration-500";
  }

  bar.style.width = `${pct}%`;
  document.getElementById("total-protein").textContent = `${totalP.toFixed(1).replace(/\.0$/, "")}g`;
  document.getElementById("total-carbs").textContent = `${totalC.toFixed(1).replace(/\.0$/, "")}g`;
  document.getElementById("total-fat").textContent = `${totalF.toFixed(1).replace(/\.0$/, "")}g`;
}

function renderMealHistory() {
  const log = getTodayLog();
  const listEl = document.getElementById("meal-history-list");
  const badgeEl = document.getElementById("history-count-badge");
  const filterVal = document.getElementById("history-filter-meal")?.value || "all";

  const filtered = filterVal === "all" ? log.meals : log.meals.filter((m) => m.mealTime === filterVal);
  if (badgeEl) badgeEl.textContent = `${filtered.length} item`;

  if (!filtered.length) {
    listEl.innerHTML = `
      <div class="bg-white dark:bg-slate-800 rounded-3xl p-6 text-center border border-dashed border-slate-200 dark:border-slate-700">
        <i class="fa-solid fa-utensils text-2xl text-slate-300 dark:text-slate-600 mb-2"></i>
        <p class="text-xs font-bold text-slate-500 dark:text-slate-400">Belum ada catatan makanan pada filter ini.</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Gunakan Cari Menu Cepat atau Tanya AI di atas.</p>
      </div>`;
    return;
  }

  const mealBadges = {
    pagi: { label: "Pagi", cls: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" },
    siang: { label: "Siang", cls: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300" },
    sore: { label: "Sore/Mlm", cls: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" },
    camilan: { label: "Camilan", cls: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" }
  };

  listEl.innerHTML = [...filtered]
    .reverse()
    .map((item) => {
      const b = mealBadges[item.mealTime] || mealBadges.camilan;
      return `
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-3.5 shadow-sm border border-slate-100 dark:border-slate-700/80 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-1.5 mb-1">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${b.cls}">${b.label}</span>
              ${item.source === "ai" ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">AI</span>` : ""}
            </div>
            <p class="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">${escapeHtml(item.name)}</p>
            <p class="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">P: ${item.p}g • K: ${item.c}g • L: ${item.f}g</p>
          </div>
          <div class="flex items-center gap-2.5 shrink-0">
            <span class="text-sm font-extrabold text-emerald-700 dark:text-emerald-400">${item.cal} <span class="text-[10px] font-semibold">kkal</span></span>
            <button type="button" onclick="deleteMealItem('${item.id}')" title="Hapus" class="text-slate-400 hover:text-rose-600 p-1.5 rounded-xl transition">
              <i class="fa-solid fa-trash-can text-xs"></i>
            </button>
          </div>
        </div>`;
    })
    .join("");
}

function deleteMealItem(id) {
  const log = getTodayLog();
  log.meals = log.meals.filter((m) => m.id !== id);
  saveState();
  renderAll();
  showToast("Item dihapus dari catatan.", "info");
}

function openReminderModal() {
  const r = state.reminders;
  openModal(`
    <h3 class="text-base font-extrabold text-slate-800 dark:text-white mb-1">Pengingat Makan 3x Sehari</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Atur jadwal pengingat lokal di browser saat aplikasi terbuka.</p>
    <label class="flex items-center gap-2 text-xs font-bold mb-3 cursor-pointer">
      <input id="rem-enabled" type="checkbox" ${r.enabled ? "checked" : ""} class="rounded">
      <span>Aktifkan pengingat</span>
    </label>
    <div class="grid grid-cols-3 gap-2 text-xs mb-4">
      <div>
        <label class="font-bold block mb-1">Pagi</label>
        <input id="rem-t0" type="time" value="${r.times[0] || "07:30"}" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 font-bold">
      </div>
      <div>
        <label class="font-bold block mb-1">Siang</label>
        <input id="rem-t1" type="time" value="${r.times[1] || "12:30"}" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 font-bold">
      </div>
      <div>
        <label class="font-bold block mb-1">Sore/Mlm</label>
        <input id="rem-t2" type="time" value="${r.times[2] || "18:30"}" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-1.5 font-bold">
      </div>
    </div>
    <div class="flex gap-2">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Tutup</button>
      <button type="button" onclick="saveReminders()" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Simpan</button>
    </div>
  `);
}

function saveReminders() {
  state.reminders.enabled = Boolean(document.getElementById("rem-enabled")?.checked);
  state.reminders.times = [
    document.getElementById("rem-t0")?.value || "07:30",
    document.getElementById("rem-t1")?.value || "12:30",
    document.getElementById("rem-t2")?.value || "18:30"
  ];
  saveState();
  closeModal();
  showToast("Pengaturan pengingat disimpan.", "success");
}

function openSettingsModal() {
  openModal(`
    <h3 class="text-base font-extrabold text-slate-800 dark:text-white mb-1">Pengaturan API & Backup</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">Tersimpan aman di penyimpanan lokal perangkat Anda.</p>
    <div class="space-y-2.5 text-xs">
      <div>
        <label class="font-bold block mb-1">Gemini API Key</label>
        <input id="set-gemini-key" type="password" value="${escapeHtml(state.geminiApiKey || "")}" placeholder="AIza..." class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono">
      </div>
      <div>
        <label class="font-bold block mb-1">URL Web App Google Apps Script</label>
        <input id="set-gas-url" type="url" value="${escapeHtml(state.appsScriptUrl || "")}" placeholder="https://script.google.com/macros/s/.../exec" class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono">
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div>
          <label class="font-bold block mb-1">Telegram Bot Token (Opsional)</label>
          <input id="set-tg-token" type="password" value="${escapeHtml(state.telegramBotToken || "")}" placeholder="123456:ABC..." class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 font-mono">
        </div>
        <div>
          <label class="font-bold block mb-1">Telegram Chat ID (Opsional)</label>
          <input id="set-tg-chat" type="text" value="${escapeHtml(state.telegramChatId || "")}" placeholder="-100..." class="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 font-mono">
        </div>
      </div>
    </div>
    <div class="flex gap-2 mt-4">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Batal</button>
      <button type="button" onclick="saveSettingsModal()" class="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Simpan</button>
    </div>
  `);
}

function saveSettingsModal() {
  state.geminiApiKey = document.getElementById("set-gemini-key")?.value.trim() || "";
  state.appsScriptUrl = document.getElementById("set-gas-url")?.value.trim() || "";
  state.telegramBotToken = document.getElementById("set-tg-token")?.value.trim() || "";
  state.telegramChatId = document.getElementById("set-tg-chat")?.value.trim() || "";
  saveState();
  closeModal();
  showToast("Pengaturan berhasil disimpan.", "success");
}

async function syncToAppsScript() {
  if (!state.appsScriptUrl) {
    showToast("Isi URL Web App Google Apps Script dulu di Pengaturan.", "error");
    openSettingsModal();
    return;
  }

  const today = getTodayKey();
  const payload = {
    date: today,
    targetCalories: state.targetCalories,
    log: getTodayLog(),
    telegram: state.telegramBotToken && state.telegramChatId
      ? { token: state.telegramBotToken, chatId: state.telegramChatId }
      : null
  };

  try {
    await fetch(state.appsScriptUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    showToast("Data dikirim ke Google Apps Script (Drive/Sheets).", "success");
  } catch (err) {
    showToast(`Gagal mengirim data: ${err.message}`, "error");
  }
}

function downloadFullBackupJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kaloriku-ai-backup-${getTodayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Backup JSON diunduh.", "success");
}

function restoreBackupFromJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || "{}"));
      if (!parsed || typeof parsed !== "object") throw new Error("JSON tidak valid");
      state = { ...createDefaultState(), ...parsed };
      saveState();
      applyTheme();
      renderAll();
      showToast("Data berhasil dipulihkan dari JSON.", "success");
    } catch (err) {
      showToast(`Gagal memulihkan JSON: ${err.message}`, "error");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

function downloadRecapCsvForDrive() {
  const log = getTodayLog();
  const today = getTodayKey();
  const rows = [
    ["Tanggal", "Waktu Makan", "Menu", "Kalori (kkal)", "Protein (g)", "Karbo (g)", "Lemak (g)"],
    ...log.meals.map((m) => [today, m.mealTime, `"${String(m.name).replace(/"/g, '""')}"`, m.cal, m.p, m.c, m.f])
  ];
  const csv = rows.map((r) => r.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kaloriku-rekap-${today}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Rekap CSV diunduh.", "success");
}

function confirmResetToday() {
  openModal(`
    <h3 class="text-base font-extrabold text-rose-600 dark:text-rose-400 mb-1">Reset Catatan Hari Ini?</h3>
    <p class="text-xs text-slate-500 dark:text-slate-400 mb-4">Seluruh makanan, air putih, dan langkah pada tanggal hari ini akan dihapus.</p>
    <div class="flex gap-2">
      <button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Batal</button>
      <button type="button" onclick="resetTodayData()" class="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold">Ya, Reset</button>
    </div>
  `);
}

function resetTodayData() {
  const today = getTodayKey();
  state.dailyLogs[today] = { meals: [], waterMl: 0, steps: 0, actualWeight: null };
  saveState();
  closeModal();
  renderAll();
  showToast("Catatan hari ini telah direset.", "info");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderDateLabel() {
  const el = document.getElementById("current-date-label");
  if (!el) return;
  const formatted = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  });
  el.textContent = formatted;
}

function renderAll() {
  renderDateLabel();
  renderCalorieDashboard();
  renderWeightSummary();
  renderWaterAndSteps();
  renderMealHistory();
  updateFoodPreview();
}

document.addEventListener("click", (e) => {
  const wrapper = document.getElementById("searchable-dropdown-wrapper");
  const list = document.getElementById("searchable-menu-list");
  if (wrapper && list && !wrapper.contains(e.target)) {
    list.classList.add("hidden");
  }
});

window.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  selectMealTime(currentMealTime);
  const firstFood = getAllFoods()[0];
  if (firstFood) {
    selectedFoodId = firstFood.id;
    const input = document.getElementById("food-search-input");
    if (input) input.value = firstFood.name;
  }
  renderSearchableMenuList("");
  renderAll();
});