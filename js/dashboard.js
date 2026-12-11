/*
 * dashboard.js
 * Dashboard page: how much of the monthly budget is left, the month's
 * totals, spending by category and the latest entries.
 */

// The month shown on the dashboard, as "YYYY-MM". Starts at this month.
let selectedMonth = getCurrentMonthKey();

function renderDashboard() {
  const today = getTodayString();
  const entries = getEntries();
  const budget = getBudgetForMonth(selectedMonth);
  const summary = calculateMonthSummary(selectedMonth, entries, budget, today);
  const monthEntries = getEntriesForMonth(entries, selectedMonth);

  renderMonthSwitcher();
  renderHero(summary);
  renderStats(summary);
  renderCategoryList(monthEntries);
  renderRecentEntries(monthEntries);
}

function renderMonthSwitcher() {
  document.getElementById('monthLabel').textContent = formatMonth(selectedMonth);
  // The dashboard looks back in time, so it stops at the current month
  document.getElementById('nextMonth').disabled = selectedMonth >= getCurrentMonthKey();
}

function changeMonth(step) {
  selectedMonth = shiftMonth(selectedMonth, step);
  renderDashboard();
}


/* ---------- Hero: the remaining budget ---------- */

function renderHero(summary) {
  const hero = document.getElementById('hero');
  const label = document.getElementById('heroLabel');
  const figure = document.getElementById('heroFigure');
  const detail = document.getElementById('heroDetail');
  const status = document.getElementById('paceStatus');
  const budgetLink = document.getElementById('heroBudgetLink');
  const monthName = formatMonth(summary.monthKey);

  hero.dataset.status = summary.status;
  budgetLink.hidden = summary.status !== 'no-budget';

  if (summary.status === 'no-budget') {
    label.textContent = 'Spent in ' + monthName;
    figure.textContent = formatMoney(summary.spent);
    detail.textContent = 'No budget is set for this month yet.';
  } else if (summary.status === 'over') {
    label.textContent = 'Over budget in ' + monthName;
    figure.textContent = formatMoney(summary.remaining);
    detail.textContent = 'Spent ' + formatMoney(summary.spent) + ' of a ' + formatMoney(summary.budget) + ' budget';
  } else {
    label.textContent = (summary.isPastMonth ? 'Left over from ' : 'Left to spend in ') + monthName;
    figure.textContent = formatMoney(summary.remaining);
    detail.textContent = 'of your ' + formatMoney(summary.budget) + ' budget';
  }

  status.hidden = false;
  status.textContent = getStatusMessage(summary);

  renderBudgetBar(summary);
}

function getStatusMessage(summary) {
  const used = Math.round(summary.percentUsed);
  const monthGone = Math.round(summary.percentOfMonth);

  if (summary.status === 'no-budget') {
    return 'No budget set';
  }
  if (summary.status === 'over') {
    return 'Over budget by ' + formatMoney(summary.remaining);
  }
  if (summary.status === 'ahead') {
    return 'Spending is ahead of the month: ' + used + '% used, ' + monthGone + '% of days gone';
  }
  if (summary.isCurrentMonth) {
    return 'On track: ' + used + '% used, ' + monthGone + '% of days gone';
  }
  return 'Finished within budget, ' + used + '% used';
}

// The bar under the big number: filled part = spent, white line = today
function renderBudgetBar(summary) {
  const runway = document.getElementById('runway');
  const track = document.getElementById('runwayTrack');
  const fill = document.getElementById('runwayFill');
  const todayMarker = document.getElementById('runwayToday');
  const todayLabel = document.getElementById('runwayTodayLabel');

  if (summary.budget <= 0) {
    runway.hidden = true;
    return;
  }
  runway.hidden = false;

  // Set the width on the next frame so the bar grows from its old width
  const fillPercent = Math.min(summary.percentUsed, 100);
  requestAnimationFrame(function () {
    fill.style.width = fillPercent.toFixed(1) + '%';
  });

  if (summary.isCurrentMonth) {
    todayMarker.hidden = false;
    todayMarker.style.left = summary.percentOfMonth.toFixed(1) + '%';
    todayLabel.textContent = 'Today, day ' + summary.daysPassed + ' of ' + summary.daysInMonth;
    alignTodayLabel(track, todayMarker, todayLabel);
  } else {
    todayMarker.hidden = true;
  }

  document.getElementById('runwaySpent').textContent =
    'Spent ' + formatMoney(summary.spent) + ' (' + Math.round(summary.percentUsed) + '%)';
  document.getElementById('runwayBudget').textContent = 'Budget ' + formatMoney(summary.budget);

  let description = 'Spent ' + Math.round(summary.percentUsed) + '% of the budget';
  if (summary.isCurrentMonth) {
    description += ' with ' + Math.round(summary.percentOfMonth) + '% of the month gone';
  }
  track.setAttribute('aria-label', description);
}

// Keeps the "Today" label inside the bar when the line is near an edge
function alignTodayLabel(track, marker, label) {
  const markerX = marker.offsetLeft;
  const halfLabel = label.offsetWidth / 2;
  if (markerX < halfLabel) {
    marker.dataset.align = 'start';
  } else if (track.clientWidth - markerX < halfLabel) {
    marker.dataset.align = 'end';
  } else {
    marker.dataset.align = 'center';
  }
}


/* ---------- Stat strip ---------- */

function renderStats(summary) {
  document.getElementById('statSpent').textContent = formatMoney(summary.spent);
  document.getElementById('statIncome').textContent = formatMoney(summary.income);

  const net = document.getElementById('statNet');
  net.textContent = formatBalance(summary.net);
  net.className = 'stat-value ' + (summary.net < 0 ? 'is-negative' : 'is-positive');

  const dailyLabel = document.getElementById('statDailyLabel');
  const daily = document.getElementById('statDaily');
  if (summary.isCurrentMonth && summary.budget > 0) {
    dailyLabel.textContent = 'Per day, ' + summary.daysLeft + (summary.daysLeft === 1 ? ' day left' : ' days left');
    daily.textContent = formatMoney(summary.dailyAllowance);
  } else {
    dailyLabel.textContent = 'Entries this month';
    daily.textContent = summary.entryCount;
  }
}


/* ---------- Lists ---------- */

function renderCategoryList(monthEntries) {
  const list = document.getElementById('categoryList');
  const totals = getCategoryTotals(monthEntries, 'expense');

  if (totals.length === 0) {
    list.innerHTML = createEmptyListHtml('No expenses recorded in this month.');
    return;
  }

  let html = createCategoryBarsHtml(totals.slice(0, 6));
  if (totals.length > 6) {
    const more = totals.length - 6;
    html += '<li class="list-more"><a href="summary.html">' + more +
      (more === 1 ? ' more category' : ' more categories') + ' in the summary</a></li>';
  }
  list.innerHTML = html;
}

function renderRecentEntries(monthEntries) {
  const list = document.getElementById('recentList');
  const latestEntries = sortNewestFirst(monthEntries).slice(0, 5);

  if (latestEntries.length === 0) {
    list.innerHTML = createEmptyListHtml('No entries in this month. <a href="entry.html">Add an entry</a>');
    return;
  }

  list.innerHTML = latestEntries.map(function (entry) {
    return createEntryItemHtml(entry);
  }).join('');
}


/* ---------- Start ---------- */

document.addEventListener('DOMContentLoaded', function () {
  setupPage();

  document.getElementById('prevMonth').addEventListener('click', function () {
    changeMonth(-1);
  });
  document.getElementById('nextMonth').addEventListener('click', function () {
    changeMonth(1);
  });

  renderDashboard();
});

// Show fresh numbers when returning with the Back button,
// or when another tab changes the saved data
window.addEventListener('pageshow', function (event) {
  if (event.persisted) {
    renderDashboard();
  }
});
window.addEventListener('storage', renderDashboard);
