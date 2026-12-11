/*
 * entry.js
 * Budget entry page.
 *   Feature 1: add income and expense entries, with form validation.
 *   Feature 2: calculate the remaining budget live while the user types,
 *              and save a budget for any month.
 * The side panel shows the chosen month's budget, what is left, and every
 * entry of that month with the balance left after it.
 */

const MAX_AMOUNT = 10000000; // ৳1,00,00,000
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/; // whole number or up to 2 decimals
const ENTRY_FIELDS = ['description', 'amount', 'date', 'category'];
const SHORT_LIST_LENGTH = 6; // entries shown before "Show all"

// Whether the side list shows every entry of the month or only the newest few
let showAllMonthEntries = false;

const entryForm = document.getElementById('entryForm');
const budgetForm = document.getElementById('budgetForm');
const budgetMonthSelect = document.getElementById('budgetMonth');


/* ---------- Entry form: reading and validating ---------- */

function getSelectedType() {
  return entryForm.querySelector('input[name="type"]:checked').value;
}

// Fills the category dropdown with the categories of one type
function fillCategoryOptions(type) {
  const select = document.getElementById('category');
  const previousChoice = select.value;
  const categories = getCategoriesByType(type);

  select.innerHTML = '<option value="">Choose a category</option>' +
    categories.map(function (category) {
      return '<option value="' + category.id + '">' + escapeHtml(category.name) + '</option>';
    }).join('');

  const stillAvailable = categories.some(function (category) {
    return category.id === previousChoice;
  });
  select.value = stillAvailable ? previousChoice : '';
}

function readEntryForm() {
  const amountInput = document.getElementById('amount');
  return {
    type: getSelectedType(),
    description: document.getElementById('description').value.trim(),
    amountText: amountInput.value.trim(),
    amountIsBadInput: amountInput.validity.badInput,
    amount: Number(amountInput.value),
    date: document.getElementById('date').value,
    category: document.getElementById('category').value,
    note: document.getElementById('note').value.trim()
  };
}

// Checks the form data. Returns an object with one message per wrong field;
// an empty object means everything is valid.
function validateEntry(data) {
  const errors = {};

  if (data.description === '') {
    errors.description = 'Enter a description.';
  } else if (data.description.length < 2) {
    errors.description = 'Use at least 2 characters.';
  }

  if (data.amountIsBadInput) {
    errors.amount = 'Use numbers only, for example 1250 or 99.50.';
  } else if (data.amountText === '') {
    errors.amount = 'Enter an amount.';
  } else if (!AMOUNT_PATTERN.test(data.amountText) || data.amount <= 0) {
    errors.amount = 'Enter an amount above 0, with at most 2 decimal places.';
  } else if (data.amount > MAX_AMOUNT) {
    errors.amount = 'Enter ' + formatMoney(MAX_AMOUNT) + ' or less.';
  }

  if (data.date === '') {
    errors.date = 'Choose a date.';
  } else if (!isValidDateString(data.date)) {
    errors.date = 'Enter a real date.';
  } else if (data.date > getTodayString()) {
    errors.date = 'The date can’t be in the future.';
  }

  if (data.category === '') {
    errors.category = 'Choose a category.';
  } else if (getCategory(data.category).type !== data.type) {
    errors.category = 'Choose a category for ' + (data.type === 'income' ? 'income.' : 'expenses.');
  }

  return errors;
}

// Shows each message under its field and marks the field as invalid
function showEntryErrors(errors) {
  ENTRY_FIELDS.forEach(function (field) {
    const input = document.getElementById(field);
    const message = document.getElementById(field + 'Error');
    if (errors[field]) {
      input.setAttribute('aria-invalid', 'true');
      message.textContent = errors[field];
    } else {
      input.removeAttribute('aria-invalid');
      message.textContent = '';
    }
  });
}

function clearEntryError(field) {
  document.getElementById(field).removeAttribute('aria-invalid');
  document.getElementById(field + 'Error').textContent = '';
}


/* ---------- Entry form: adding ---------- */

function handleEntrySubmit(event) {
  event.preventDefault();

  const data = readEntryForm();
  const errors = validateEntry(data);
  showEntryErrors(errors);

  const firstWrongField = ENTRY_FIELDS.find(function (field) {
    return errors[field];
  });
  if (firstWrongField) {
    document.getElementById(firstWrongField).focus();
    return;
  }

  const newEntry = addEntry({
    type: data.type,
    description: data.description,
    category: data.category,
    amount: roundMoney(data.amount),
    date: data.date,
    note: data.note
  });

  showToast(getAddedMessage(newEntry));

  // Clear the typed values but keep type, date and category for the next entry
  document.getElementById('description').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('note').value = '';
  document.getElementById('description').focus();

  // Show the new entry's month in the side panel
  selectSideMonth(getMonthKey(newEntry.date));
  renderSidePanel(true);
  updatePreview();
}

// "Expense added. ৳11,400 left for December 2026."
function getAddedMessage(entry) {
  const monthKey = getMonthKey(entry.date);
  const monthName = formatMonth(monthKey);
  if (entry.type === 'income') {
    return 'Income added to ' + monthName + '.';
  }
  const budget = getBudgetForMonth(monthKey);
  if (budget <= 0) {
    return 'Expense added to ' + monthName + '.';
  }
  const remaining = calculateRemainingAfter(monthKey, getEntries(), budget, 0);
  if (remaining < 0) {
    return 'Expense added. ' + monthName + ' is ' + formatMoney(remaining) + ' over budget.';
  }
  return 'Expense added. ' + formatMoney(remaining) + ' left for ' + monthName + '.';
}

function handleTypeChange() {
  const type = getSelectedType();
  fillCategoryOptions(type);
  clearEntryError('category');
  document.getElementById('submitEntry').textContent = type === 'income' ? 'Add income' : 'Add expense';
  updatePreview();
}

function setEntryDefaults() {
  const dateInput = document.getElementById('date');
  dateInput.max = getTodayString();
  dateInput.value = getTodayString();
  handleTypeChange();
}


/* ---------- Live remaining-budget preview ---------- */

function updatePreview() {
  const preview = document.getElementById('entryPreview');
  const data = readEntryForm();
  const monthKey = isValidDateString(data.date) ? getMonthKey(data.date) : getCurrentMonthKey();
  const monthName = formatMonth(monthKey);
  const entries = getEntries();
  const budget = getBudgetForMonth(monthKey);
  const hasAmount = AMOUNT_PATTERN.test(data.amountText) && data.amount > 0;
  const amount = hasAmount ? data.amount : 0;

  if (data.type === 'income') {
    const monthIncome = sumAmounts(getEntriesForMonth(entries, monthKey), 'income');
    preview.dataset.tone = 'good';
    preview.innerHTML = 'Income does not change the spending budget. Income for ' + monthName +
      ' will be <strong>' + formatMoney(roundMoney(monthIncome + amount)) + '</strong>.';
    return;
  }

  if (budget <= 0) {
    preview.dataset.tone = '';
    preview.innerHTML = 'No budget is set for ' + monthName +
      '. <a href="#budget">Set a budget</a> to see what is left after this expense.';
    return;
  }

  const remainingAfter = calculateRemainingAfter(monthKey, entries, budget, amount);

  if (!hasAmount) {
    preview.dataset.tone = '';
    preview.innerHTML = remainingAfter < 0
      ? monthName + ' is already <strong>' + formatMoney(remainingAfter) + ' over budget</strong>.'
      : '<strong>' + formatMoney(remainingAfter) + '</strong> is left of the ' + formatMoney(budget) +
        ' budget for ' + monthName + '. Type an amount to see what will be left after it.';
    return;
  }

  if (remainingAfter < 0) {
    preview.dataset.tone = 'over';
    preview.innerHTML = 'This expense puts ' + monthName + ' <strong>' +
      formatMoney(remainingAfter) + ' over budget</strong>.';
  } else if (remainingAfter < budget * 0.1) {
    preview.dataset.tone = 'warning';
    preview.innerHTML = 'After this expense only <strong>' + formatMoney(remainingAfter) +
      '</strong> of ' + formatMoney(budget) + ' will be left for ' + monthName + '.';
  } else {
    preview.dataset.tone = 'good';
    preview.innerHTML = 'After this expense <strong>' + formatMoney(remainingAfter) +
      '</strong> of ' + formatMoney(budget) + ' will be left for ' + monthName + '.';
  }
}


/* ---------- Monthly budget form ---------- */

// Months from 5 months ago to 2 months ahead, so future months can be planned
function fillBudgetMonthOptions() {
  const currentMonth = getCurrentMonthKey();
  let optionsHtml = '';
  for (let offset = -5; offset <= 2; offset++) {
    const monthKey = shiftMonth(currentMonth, offset);
    optionsHtml += '<option value="' + monthKey + '">' + formatMonth(monthKey) + '</option>';
  }
  budgetMonthSelect.innerHTML = optionsHtml;
  budgetMonthSelect.value = currentMonth;
}

function selectSideMonth(monthKey) {
  const isListed = Array.from(budgetMonthSelect.options).some(function (option) {
    return option.value === monthKey;
  });
  if (isListed) {
    budgetMonthSelect.value = monthKey;
  }
}

function handleBudgetSubmit(event) {
  event.preventDefault();

  const amountInput = document.getElementById('budgetAmount');
  const errorText = document.getElementById('budgetAmountError');
  const text = amountInput.value.trim();
  const amount = Number(text);
  let error = '';

  if (amountInput.validity.badInput) {
    error = 'Use numbers only, for example 30000.';
  } else if (text === '') {
    error = 'Enter a budget amount.';
  } else if (!AMOUNT_PATTERN.test(text) || amount <= 0) {
    error = 'Enter an amount above 0.';
  } else if (amount > MAX_AMOUNT) {
    error = 'Enter ' + formatMoney(MAX_AMOUNT) + ' or less.';
  }

  if (error) {
    amountInput.setAttribute('aria-invalid', 'true');
    errorText.textContent = error;
    amountInput.focus();
    return;
  }

  amountInput.removeAttribute('aria-invalid');
  errorText.textContent = '';

  const monthKey = budgetMonthSelect.value;
  setBudgetForMonth(monthKey, roundMoney(amount));
  showToast('Budget saved: ' + formatMoney(amount) + ' for ' + formatMonth(monthKey) + '.');
  renderSidePanel(true);
  updatePreview();
}


/* ---------- Side panel: budget snapshot and the month's entries ---------- */

// fillBudgetInput: also put the saved budget into the budget field
function renderSidePanel(fillBudgetInput) {
  const monthKey = budgetMonthSelect.value;
  const entries = getEntries();
  const budget = getBudgetForMonth(monthKey);
  const summary = calculateMonthSummary(monthKey, entries, budget, getTodayString());

  if (fillBudgetInput) {
    document.getElementById('budgetAmount').value = budget > 0 ? budget : '';
  }

  // Snapshot: budget, spent and what is left
  document.getElementById('snapshotBudget').textContent = budget > 0 ? formatMoney(budget) : 'Not set';
  document.getElementById('snapshotSpent').textContent = formatMoney(summary.spent);
  const remainingLabel = document.getElementById('snapshotRemainingLabel');
  const remainingValue = document.getElementById('snapshotRemaining');
  if (budget <= 0) {
    remainingLabel.textContent = 'Left';
    remainingValue.textContent = '–';
    remainingValue.className = '';
  } else {
    remainingLabel.textContent = summary.remaining < 0 ? 'Over budget' : 'Left';
    remainingValue.textContent = formatMoney(summary.remaining);
    remainingValue.className = summary.remaining < 0 ? 'is-negative' : 'is-positive';
  }

  // Every entry of the month, newest first, with the balance after it
  const monthEntries = getEntriesForMonth(entries, monthKey);
  const balances = budget > 0 ? calculateRunningBalances(monthEntries, budget) : {};
  const list = document.getElementById('monthEntries');

  document.getElementById('monthEntriesTitle').textContent = 'Entries in ' + formatMonth(monthKey);
  document.getElementById('monthEntriesCount').textContent =
    monthEntries.length + (monthEntries.length === 1 ? ' entry' : ' entries');

  const toggleButton = document.getElementById('toggleMonthEntries');

  if (monthEntries.length === 0) {
    list.innerHTML = createEmptyListHtml('No entries in ' + formatMonth(monthKey) + ' yet.');
    toggleButton.hidden = true;
    return;
  }

  const sortedEntries = sortNewestFirst(monthEntries);
  const visibleEntries = showAllMonthEntries ? sortedEntries : sortedEntries.slice(0, SHORT_LIST_LENGTH);

  list.innerHTML = visibleEntries.map(function (entry) {
    return createEntryItemHtml(entry, {
      balanceAfter: budget > 0 ? balances[entry.id] : undefined,
      showDelete: true
    });
  }).join('');

  // "Show all 14 entries" / "Show fewer entries"
  toggleButton.hidden = sortedEntries.length <= SHORT_LIST_LENGTH;
  toggleButton.textContent = showAllMonthEntries
    ? 'Show fewer entries'
    : 'Show all ' + sortedEntries.length + ' entries';
  toggleButton.setAttribute('aria-expanded', String(showAllMonthEntries));
}

function toggleMonthEntries() {
  showAllMonthEntries = !showAllMonthEntries;
  renderSidePanel(false);
}

// Delete buttons in the list (one listener for the whole list)
function handleListClick(event) {
  const button = event.target.closest('[data-delete-id]');
  if (!button) {
    return;
  }
  const entry = findEntry(button.dataset.deleteId);
  if (!entry) {
    return;
  }

  confirmAction({
    title: 'Delete this entry?',
    message: entry.description + ' (' + formatSignedAmount(entry) + ' on ' + formatDate(entry.date) +
      ') will be removed and the totals will be updated.',
    confirmLabel: 'Delete entry'
  }).then(function (confirmed) {
    if (confirmed) {
      deleteEntry(entry.id);
      showToast('Entry deleted.');
      renderSidePanel(false);
      updatePreview();
    }
  });
}


/* ---------- Start ---------- */

document.addEventListener('DOMContentLoaded', function () {
  setupPage();
  fillBudgetMonthOptions();
  setEntryDefaults();
  renderSidePanel(true);
  updatePreview();

  entryForm.addEventListener('submit', handleEntrySubmit);
  budgetForm.addEventListener('submit', handleBudgetSubmit);

  // Feature 2: recalculate the remaining budget on every change
  entryForm.querySelectorAll('input[name="type"]').forEach(function (radio) {
    radio.addEventListener('change', handleTypeChange);
  });
  document.getElementById('amount').addEventListener('input', function () {
    clearEntryError('amount');
    updatePreview();
  });
  document.getElementById('date').addEventListener('change', function () {
    clearEntryError('date');
    updatePreview();
  });
  document.getElementById('description').addEventListener('input', function () {
    clearEntryError('description');
  });
  document.getElementById('category').addEventListener('change', function () {
    clearEntryError('category');
  });

  // "Clear form" resets the fields; then today's date and the lists come back
  entryForm.addEventListener('reset', function () {
    setTimeout(function () {
      showEntryErrors({});
      setEntryDefaults();
    }, 0);
  });

  budgetMonthSelect.addEventListener('change', function () {
    document.getElementById('budgetAmount').removeAttribute('aria-invalid');
    document.getElementById('budgetAmountError').textContent = '';
    showAllMonthEntries = false;
    renderSidePanel(true);
  });

  document.getElementById('monthEntries').addEventListener('click', handleListClick);
  document.getElementById('toggleMonthEntries').addEventListener('click', toggleMonthEntries);

  // Coming from "Set a monthly budget" on the dashboard
  if (window.location.hash === '#budget') {
    document.getElementById('budgetAmount').focus();
  }
});

window.addEventListener('pageshow', function (event) {
  if (event.persisted) {
    renderSidePanel(true);
    updatePreview();
  }
});
window.addEventListener('storage', function () {
  renderSidePanel(true);
  updatePreview();
});
