/*
 * storage.js
 * Saves and loads data with the browser's Local Storage.
 *
 * Two things are stored, each as JSON text:
 *   entries  an array of entry objects
 *            { id, type, description, category, amount, date, note }
 *   budgets  an object of monthly budgets, keyed by month
 *            { "2026-12": 30000, "2026-11": 28000 }
 */

const STORAGE_KEYS = {
  entries: 'budgetPlanner.entries',
  budgets: 'budgetPlanner.budgets'
};

// If Local Storage is blocked (some private windows), data is kept here
// instead. It then only lasts until the page is closed.
const memoryStore = {};


/* ---------- Low-level read and write ---------- */

function readJson(key, fallbackValue) {
  try {
    const savedText = localStorage.getItem(key);
    return savedText === null ? fallbackValue : JSON.parse(savedText);
  } catch (error) {
    return key in memoryStore ? memoryStore[key] : fallbackValue;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    memoryStore[key] = value;
  }
}

function hasSavedData() {
  try {
    return localStorage.getItem(STORAGE_KEYS.entries) !== null;
  } catch (error) {
    return STORAGE_KEYS.entries in memoryStore;
  }
}

// On the very first visit the planner is filled with sample data,
// so every screen has something to show.
function initStorage() {
  if (!hasSavedData()) {
    loadSampleData();
  }
}


/* ---------- Entries ---------- */

function getEntries() {
  return readJson(STORAGE_KEYS.entries, []);
}

function saveEntries(entries) {
  writeJson(STORAGE_KEYS.entries, entries);
}

function createEntryId() {
  return 'entry-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

// Adds a new entry and returns it (with its new id)
function addEntry(entryData) {
  const entries = getEntries();
  const newEntry = {
    id: createEntryId(),
    type: entryData.type,
    description: entryData.description,
    category: entryData.category,
    amount: entryData.amount,
    date: entryData.date,
    note: entryData.note || ''
  };
  entries.push(newEntry);
  saveEntries(entries);
  return newEntry;
}

// Removes one entry. Returns true if something was deleted.
function deleteEntry(entryId) {
  const entries = getEntries();
  const keptEntries = entries.filter(function (entry) {
    return entry.id !== entryId;
  });
  saveEntries(keptEntries);
  return keptEntries.length < entries.length;
}

function findEntry(entryId) {
  return getEntries().find(function (entry) {
    return entry.id === entryId;
  });
}


/* ---------- Monthly budgets ---------- */

function getBudgets() {
  return readJson(STORAGE_KEYS.budgets, {});
}

function getBudgetForMonth(monthKey) {
  return getBudgets()[monthKey] || 0;
}

function setBudgetForMonth(monthKey, amount) {
  const budgets = getBudgets();
  budgets[monthKey] = amount;
  writeJson(STORAGE_KEYS.budgets, budgets);
}


/* ---------- Sample data and reset ---------- */

// Turns SAMPLE_ENTRIES (from data.js) into entries with real dates
function buildSampleEntries() {
  const today = getTodayString();
  const currentMonth = getMonthKey(today);
  const todayDay = Number(today.slice(8, 10));
  const entries = [];

  SAMPLE_ENTRIES.forEach(function (sample, index) {
    // Skip this month's sample entries that would be dated after today
    if (sample.monthsAgo === 0 && sample.day > todayDay) {
      return;
    }
    const monthKey = shiftMonth(currentMonth, -sample.monthsAgo);
    const day = Math.min(sample.day, getDaysInMonth(monthKey));

    entries.push({
      id: 'sample-' + (index + 1),
      type: sample.type,
      description: sample.description,
      category: sample.category,
      amount: sample.amount,
      date: monthKey + '-' + padNumber(day),
      note: sample.note || ''
    });
  });

  return entries;
}

function buildSampleBudgets() {
  const currentMonth = getCurrentMonthKey();
  const budgets = {};
  SAMPLE_BUDGETS.forEach(function (sample) {
    budgets[shiftMonth(currentMonth, -sample.monthsAgo)] = sample.amount;
  });
  return budgets;
}

function loadSampleData() {
  saveEntries(buildSampleEntries());
  writeJson(STORAGE_KEYS.budgets, buildSampleBudgets());
}

function clearAllData() {
  saveEntries([]);
  writeJson(STORAGE_KEYS.budgets, {});
}
