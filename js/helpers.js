/*
 * helpers.js
 * Small reusable functions for money, dates, categories and safe HTML.
 * Every page loads this file before storage.js and budget.js.
 */

const CURRENCY_SYMBOL = '৳';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

// "en-IN" groups digits the way Bangladesh does: 125000 -> 1,25,000
const amountFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });


/* ---------- Money ---------- */

// 18150 -> "৳18,150". The sign is added separately where it is needed.
function formatMoney(amount) {
  return CURRENCY_SYMBOL + amountFormatter.format(Math.abs(amount));
}

// Income gets a plus sign, expenses a minus sign: "+৳6,000", "−৳450"
function formatSignedAmount(entry) {
  const sign = entry.type === 'income' ? '+' : '−';
  return sign + formatMoney(entry.amount);
}

// A positive or negative balance: "৳2,000" or "−৳2,000"
function formatBalance(amount) {
  return (amount < 0 ? '−' : '') + formatMoney(amount);
}

// Round to 2 decimal places so 0.1 + 0.2 shows as 0.3, not 0.30000000000000004
function roundMoney(value) {
  return Math.round(value * 100) / 100;
}


/* ---------- Dates ----------
   Dates are stored as text in the form "YYYY-MM-DD" and months as "YYYY-MM".
   This text sorts correctly and avoids time zone problems. */

function padNumber(value) {
  return String(value).padStart(2, '0');
}

function toDateString(year, month, day) {
  return year + '-' + padNumber(month) + '-' + padNumber(day);
}

// Today in the user's own time zone, e.g. "2026-12-11"
function getTodayString() {
  const now = new Date();
  return toDateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

// "2026-12-11" -> "2026-12"
function getMonthKey(dateString) {
  return dateString.slice(0, 7);
}

function getCurrentMonthKey() {
  return getMonthKey(getTodayString());
}

// Move a month forwards or backwards: shiftMonth("2026-01", -1) -> "2025-12"
function shiftMonth(monthKey, offset) {
  const parts = monthKey.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1 + offset, 1);
  return date.getFullYear() + '-' + padNumber(date.getMonth() + 1);
}

// Number of days in a month: "2026-02" -> 28
function getDaysInMonth(monthKey) {
  const parts = monthKey.split('-').map(Number);
  return new Date(parts[0], parts[1], 0).getDate();
}

// "2026-12" -> "December 2026"
function formatMonth(monthKey) {
  const parts = monthKey.split('-').map(Number);
  return MONTH_NAMES[parts[1] - 1] + ' ' + parts[0];
}

// "2026-12" -> "Dec 2026"
function formatShortMonth(monthKey) {
  const parts = monthKey.split('-').map(Number);
  return MONTH_NAMES[parts[1] - 1].slice(0, 3) + ' ' + parts[0];
}

// "2026-12-05" -> "5 Dec 2026"
function formatDate(dateString) {
  const parts = dateString.split('-').map(Number);
  return parts[2] + ' ' + MONTH_NAMES[parts[1] - 1].slice(0, 3) + ' ' + parts[0];
}

// Checks that text is a real calendar date in the form YYYY-MM-DD
function isValidDateString(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parts = value.split('-').map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.getFullYear() === parts[0] &&
         date.getMonth() === parts[1] - 1 &&
         date.getDate() === parts[2];
}


/* ---------- Categories ---------- */

function getCategory(categoryId) {
  const found = CATEGORIES.find(function (category) {
    return category.id === categoryId;
  });
  return found || { id: categoryId, name: 'Uncategorised', type: 'expense', color: '#7C8B85' };
}

function getCategoriesByType(type) {
  return CATEGORIES.filter(function (category) {
    return category.type === type;
  });
}


/* ---------- Safe HTML ---------- */

// Text typed by the user is escaped before it is put inside HTML,
// so something like <script> is shown as text and never runs.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
