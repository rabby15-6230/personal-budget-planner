/*
 * summary.js
 * Summary page: filter and search entries, totals of what is shown,
 * a breakdown by category, budget against spending for six months,
 * and the full list of entries with delete buttons.
 */

const filterForm = document.getElementById('filterForm');
const monthSelect = document.getElementById('filterMonth');
const typeSelect = document.getElementById('filterType');
const categorySelect = document.getElementById('filterCategory');
const searchInput = document.getElementById('searchText');


/* ---------- Filter options ---------- */

function fillFilterOptions() {
  const previousMonth = monthSelect.value;

  // Every month that has entries or a budget, newest first
  const monthKeys = new Set([getCurrentMonthKey()]);
  getEntries().forEach(function (entry) {
    monthKeys.add(getMonthKey(entry.date));
  });
  Object.keys(getBudgets()).forEach(function (monthKey) {
    monthKeys.add(monthKey);
  });
  const sortedMonths = Array.from(monthKeys).sort().reverse();

  monthSelect.innerHTML = '<option value="all">All months</option>' +
    sortedMonths.map(function (monthKey) {
      return '<option value="' + monthKey + '">' + formatMonth(monthKey) + '</option>';
    }).join('');
  monthSelect.value = sortedMonths.includes(previousMonth) || previousMonth === 'all'
    ? previousMonth
    : getCurrentMonthKey();

  // Categories grouped by type
  categorySelect.innerHTML = '<option value="all">All categories</option>' +
    createCategoryGroupHtml('Expense categories', 'expense') +
    createCategoryGroupHtml('Income categories', 'income');
}

function createCategoryGroupHtml(label, type) {
  return '<optgroup label="' + label + '">' +
    getCategoriesByType(type).map(function (category) {
      return '<option value="' + category.id + '">' + escapeHtml(category.name) + '</option>';
    }).join('') +
    '</optgroup>';
}

function getFilters() {
  return {
    month: monthSelect.value,
    type: typeSelect.value,
    category: categorySelect.value,
    search: searchInput.value
  };
}


/* ---------- Rendering ---------- */

function renderSummary() {
  const entries = getEntries();
  const filters = getFilters();
  const shownEntries = sortNewestFirst(filterEntries(entries, filters));

  renderTotals(shownEntries);
  renderBudgetNote(filters, entries);
  renderCategoryBreakdown(shownEntries, filters);
  renderMonthHistory(filters, entries);
  renderLedger(shownEntries, filters);
}

// Totals of the entries that match the filters
function renderTotals(shownEntries) {
  const totals = calculateTotals(shownEntries);
  document.getElementById('totalCount').textContent = totals.count;
  document.getElementById('totalIncome').textContent = formatMoney(totals.income);
  document.getElementById('totalExpense').textContent = formatMoney(totals.expenses);

  const net = document.getElementById('totalNet');
  net.textContent = formatBalance(totals.net);
  net.className = 'stat-value ' + (totals.net < 0 ? 'is-negative' : 'is-positive');
}

// For one chosen month: budget, all of that month's spending and what is left
function renderBudgetNote(filters, entries) {
  const note = document.getElementById('budgetNote');
  if (filters.month === 'all') {
    note.hidden = true;
    return;
  }

  const budget = getBudgetForMonth(filters.month);
  const summary = calculateMonthSummary(filters.month, entries, budget, getTodayString());
  const monthName = formatMonth(filters.month);
  note.hidden = false;

  if (budget <= 0) {
    note.dataset.tone = '';
    note.innerHTML = 'No budget is set for ' + monthName + '. <a href="entry.html#budget">Set a budget</a>';
    return;
  }

  const used = Math.round(summary.percentUsed);
  const result = summary.remaining < 0
    ? '<strong>' + formatMoney(summary.remaining) + ' over budget</strong>'
    : '<strong>' + formatMoney(summary.remaining) + ' left</strong>';

  note.dataset.tone = summary.remaining < 0 ? 'over' : '';
  note.innerHTML = monthName + ' budget: <strong>' + formatMoney(budget) + '</strong>. All expenses of the month: <strong>' +
    formatMoney(summary.spent) + '</strong> (' + used + '%), ' + result + '.';
}

function renderCategoryBreakdown(shownEntries, filters) {
  const type = filters.type === 'income' ? 'income' : 'expense';
  const list = document.getElementById('categoryBreakdown');
  const totals = getCategoryTotals(shownEntries, type);

  document.getElementById('breakdownTitle').textContent =
    type === 'income' ? 'Income by category' : 'Expenses by category';

  list.innerHTML = totals.length > 0
    ? createCategoryBarsHtml(totals)
    : createEmptyListHtml('Nothing to break down for these filters.');
}

// Six months of budget (outline) against spending (fill)
function renderMonthHistory(filters, entries) {
  const endMonth = filters.month === 'all' ? getCurrentMonthKey() : filters.month;
  const history = calculateMonthHistory(endMonth, 6, entries, getBudgets());
  const largestValue = Math.max(1, ...history.map(function (month) {
    return Math.max(month.budget, month.spent);
  }));

  document.getElementById('monthHistory').innerHTML = history.map(function (month) {
    const isOver = month.budget > 0 && month.spent > month.budget;
    const isSelected = month.monthKey === filters.month;
    const budgetWidth = (month.budget / largestValue) * 100;
    const spentWidth = (month.spent / largestValue) * 100;

    let valueText;
    if (month.budget <= 0) {
      valueText = month.spent > 0 ? formatMoney(month.spent) + ' spent' : 'No budget';
    } else if (isOver) {
      valueText = formatMoney(month.remaining) + ' over';
    } else {
      valueText = formatMoney(month.remaining) + ' left';
    }

    const description = formatMonth(month.monthKey) + ': budget ' + formatMoney(month.budget) +
      ', spent ' + formatMoney(month.spent);

    return `
      <li class="month-bar${isOver ? ' is-over' : ''}${isSelected ? ' is-selected' : ''}">
        <span class="month-bar-label">${formatShortMonth(month.monthKey)}</span>
        <div class="month-bar-track" role="img" aria-label="${description}">
          ${month.budget > 0 ? `<span class="month-bar-budget" style="width: ${budgetWidth.toFixed(1)}%"></span>` : ''}
          <span class="month-bar-spent" style="width: ${spentWidth.toFixed(1)}%"></span>
        </div>
        <span class="month-bar-value">${valueText}</span>
      </li>`;
  }).join('');

  // Average spending of the six months and how many went over budget
  const totalSpent = history.reduce(function (sum, month) {
    return sum + month.spent;
  }, 0);
  const monthsOver = history.filter(function (month) {
    return month.budget > 0 && month.spent > month.budget;
  }).length;
  document.getElementById('historyAverage').textContent = formatMoney(Math.round(totalSpent / history.length));
  document.getElementById('historyOver').textContent = monthsOver + ' of ' + history.length;
}

// The table of entries, newest first
function renderLedger(shownEntries, filters) {
  const table = document.getElementById('ledgerTable');
  const emptyState = document.getElementById('emptyState');
  const count = shownEntries.length;

  document.getElementById('ledgerCount').textContent = count + (count === 1 ? ' entry' : ' entries');

  if (count === 0) {
    table.hidden = true;
    emptyState.hidden = false;
    document.getElementById('ledgerBody').innerHTML = '';
    return;
  }
  table.hidden = false;
  emptyState.hidden = true;

  document.getElementById('ledgerBody').innerHTML = shownEntries.map(function (entry) {
    const category = getCategory(entry.category);
    const amountClass = entry.type === 'income' ? 'amount-income' : 'amount-expense';
    const noteHtml = entry.note ? '<span class="ledger-note">' + escapeHtml(entry.note) + '</span>' : '';
    return `
      <tr>
        <td class="col-date"><time datetime="${entry.date}">${formatDate(entry.date)}</time></td>
        <td class="col-desc"><span class="ledger-description">${escapeHtml(entry.description)}</span>${noteHtml}</td>
        <td class="col-category"><span class="tag" style="--tag-color: ${category.color}">${escapeHtml(category.name)}</span></td>
        <td class="num col-amount ${amountClass}">${formatSignedAmount(entry)}</td>
        <td class="col-action">
          <button type="button" class="icon-button delete-button" data-delete-id="${escapeHtml(entry.id)}"
                  aria-label="Delete ${escapeHtml(entry.description)}">${TRASH_ICON}</button>
        </td>
      </tr>`;
  }).join('');

  // Total row: with a type filter it is the total of that type
  const totals = calculateTotals(shownEntries);
  const totalLabel = document.getElementById('ledgerTotalLabel');
  const totalCell = document.getElementById('ledgerTotal');
  let totalValue = totals.net;
  if (filters.type === 'expense') {
    totalLabel.textContent = 'Total expenses';
    totalValue = totals.expenses;
  } else if (filters.type === 'income') {
    totalLabel.textContent = 'Total income';
    totalValue = totals.income;
  } else {
    totalLabel.textContent = 'Net total (income minus expenses)';
  }
  totalCell.innerHTML = '<span>' + formatBalance(totalValue) + '</span>';
  totalCell.className = 'num ledger-total' + (filters.type === 'all' ? (totalValue < 0 ? ' is-negative' : ' is-positive') : '');
}


/* ---------- Delete ---------- */

function handleLedgerClick(event) {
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
      renderSummary();
      showToast('Entry deleted.');
    }
  });
}


/* ---------- Export to CSV ---------- */

// Downloads the entries that match the filters as a CSV file,
// which opens in Excel or Google Sheets
function exportToCsv() {
  const filters = getFilters();
  const shownEntries = sortNewestFirst(filterEntries(getEntries(), filters));

  if (shownEntries.length === 0) {
    showToast('There are no entries to export. Change the filters first.', 'error');
    return;
  }

  const header = ['Date', 'Type', 'Description', 'Category', 'Amount (BDT)', 'Note'];
  const rows = shownEntries.map(function (entry) {
    return [
      entry.date,
      entry.type === 'income' ? 'Income' : 'Expense',
      entry.description,
      getCategory(entry.category).name,
      entry.type === 'income' ? entry.amount : -entry.amount,
      entry.note
    ];
  });

  const csvText = [header].concat(rows).map(function (row) {
    return row.map(toCsvCell).join(',');
  }).join('\r\n');

  // The ﻿ mark tells Excel that the file is UTF-8
  const file = new Blob(['﻿' + csvText], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'budget-entries-' + (filters.month === 'all' ? 'all-months' : filters.month) + '.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(link.href);

  showToast('Exported ' + shownEntries.length + (shownEntries.length === 1 ? ' entry' : ' entries') + ' to CSV.');
}

function toCsvCell(value) {
  let text = String(value);
  // Text starting with = + - @ could run as a formula in a spreadsheet
  if (typeof value === 'string' && /^[=+\-@]/.test(text)) {
    text = "'" + text;
  }
  // Cells with commas, quotes or line breaks go inside quotes
  if (/[",\r\n]/.test(text)) {
    text = '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}


/* ---------- Start ---------- */

document.addEventListener('DOMContentLoaded', function () {
  setupPage();
  fillFilterOptions();
  renderSummary();

  document.getElementById('exportCsv').addEventListener('click', exportToCsv);

  // Filters update the page straight away; search updates while typing
  monthSelect.addEventListener('change', renderSummary);
  typeSelect.addEventListener('change', renderSummary);
  categorySelect.addEventListener('change', renderSummary);
  searchInput.addEventListener('input', renderSummary);
  filterForm.addEventListener('submit', function (event) {
    event.preventDefault();
  });

  // "Clear filters" shows every entry of every month
  filterForm.addEventListener('reset', function () {
    setTimeout(function () {
      monthSelect.value = 'all';
      renderSummary();
    }, 0);
  });
  document.getElementById('emptyClearFilters').addEventListener('click', function () {
    filterForm.reset();
  });

  document.getElementById('ledgerBody').addEventListener('click', handleLedgerClick);
});

window.addEventListener('pageshow', function (event) {
  if (event.persisted) {
    fillFilterOptions();
    renderSummary();
  }
});
window.addEventListener('storage', function () {
  fillFilterOptions();
  renderSummary();
});
