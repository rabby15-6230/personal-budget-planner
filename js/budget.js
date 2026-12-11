/*
 * budget.js
 * All the budget calculations: totals, remaining budget, category
 * breakdown, running balances and filtering.
 * These functions only calculate and return values. They never change
 * the page, so the same function is reused by all three pages.
 */


/* ---------- Picking entries ---------- */

function getEntriesForMonth(entries, monthKey) {
  return entries.filter(function (entry) {
    return getMonthKey(entry.date) === monthKey;
  });
}

// Newest date first. Entries on the same date: the one added last comes first.
function sortNewestFirst(entries) {
  return entries.slice().reverse().sort(function (a, b) {
    return b.date.localeCompare(a.date);
  });
}

// Oldest date first, in the order the entries were added
function sortOldestFirst(entries) {
  return entries.slice().sort(function (a, b) {
    return a.date.localeCompare(b.date);
  });
}


/* ---------- Totals ---------- */

// Adds up the amounts of one type: 'expense' or 'income'
function sumAmounts(entries, type) {
  const total = entries
    .filter(function (entry) { return entry.type === type; })
    .reduce(function (sum, entry) { return sum + entry.amount; }, 0);
  return roundMoney(total);
}

function calculateTotals(entries) {
  const income = sumAmounts(entries, 'income');
  const expenses = sumAmounts(entries, 'expense');
  return {
    count: entries.length,
    income: income,
    expenses: expenses,
    net: roundMoney(income - expenses)
  };
}


/* ---------- Remaining budget (the main calculation) ----------
   remaining budget = monthly budget - total expenses of that month
   Income is shown separately and does not change the spending budget. */

function calculateMonthSummary(monthKey, entries, budget, todayString) {
  const monthEntries = getEntriesForMonth(entries, monthKey);
  const spent = sumAmounts(monthEntries, 'expense');
  const income = sumAmounts(monthEntries, 'income');
  const remaining = roundMoney(budget - spent);
  const percentUsed = budget > 0 ? (spent / budget) * 100 : 0;

  // How far through the month are we? A past month counts as finished.
  const currentMonth = getMonthKey(todayString);
  const daysInMonth = getDaysInMonth(monthKey);
  const isCurrentMonth = monthKey === currentMonth;
  let daysPassed = 0;
  if (monthKey < currentMonth) {
    daysPassed = daysInMonth;
  } else if (isCurrentMonth) {
    daysPassed = Number(todayString.slice(8, 10));
  }
  const percentOfMonth = (daysPassed / daysInMonth) * 100;

  // Days left including today, and how much can be spent per day
  const daysLeft = isCurrentMonth ? daysInMonth - daysPassed + 1 : 0;
  const dailyAllowance = daysLeft > 0 && remaining > 0 ? Math.floor(remaining / daysLeft) : 0;

  return {
    monthKey: monthKey,
    budget: budget,
    spent: spent,
    income: income,
    net: roundMoney(income - spent),
    remaining: remaining,
    percentUsed: percentUsed,
    isCurrentMonth: isCurrentMonth,
    isPastMonth: monthKey < currentMonth,
    daysInMonth: daysInMonth,
    daysPassed: daysPassed,
    daysLeft: daysLeft,
    percentOfMonth: percentOfMonth,
    dailyAllowance: dailyAllowance,
    entryCount: monthEntries.length,
    status: getBudgetStatus(budget, remaining, percentUsed, percentOfMonth, isCurrentMonth)
  };
}

// One word for the state of the budget, used for colours and messages
function getBudgetStatus(budget, remaining, percentUsed, percentOfMonth, isCurrentMonth) {
  if (budget <= 0) {
    return 'no-budget';
  }
  if (remaining < 0) {
    return 'over';
  }
  // Spending clearly faster than the days are passing
  if (isCurrentMonth && percentUsed > percentOfMonth + 15) {
    return 'ahead';
  }
  return 'on-track';
}

// What would be left after one more expense of this amount
function calculateRemainingAfter(monthKey, entries, budget, extraExpense) {
  const spent = sumAmounts(getEntriesForMonth(entries, monthKey), 'expense');
  return roundMoney(budget - spent - extraExpense);
}

// For every entry of a month: how much of the budget was left right after it
function calculateRunningBalances(monthEntries, budget) {
  const balances = {};
  let spentSoFar = 0;
  sortOldestFirst(monthEntries).forEach(function (entry) {
    if (entry.type === 'expense') {
      spentSoFar += entry.amount;
    }
    balances[entry.id] = roundMoney(budget - spentSoFar);
  });
  return balances;
}


/* ---------- Category breakdown ---------- */

// Total per category, largest first, with each category's share in percent
function getCategoryTotals(entries, type) {
  const totals = {};
  entries.forEach(function (entry) {
    if (entry.type === type) {
      totals[entry.category] = (totals[entry.category] || 0) + entry.amount;
    }
  });

  const grandTotal = Object.values(totals).reduce(function (sum, value) {
    return sum + value;
  }, 0);

  return Object.keys(totals)
    .map(function (categoryId) {
      return {
        category: getCategory(categoryId),
        total: roundMoney(totals[categoryId]),
        percent: grandTotal > 0 ? (totals[categoryId] / grandTotal) * 100 : 0
      };
    })
    .sort(function (a, b) {
      return b.total - a.total;
    });
}


/* ---------- Month history ---------- */

// The last `count` months ending with endMonthKey, oldest first
function getRecentMonthKeys(endMonthKey, count) {
  const months = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    months.push(shiftMonth(endMonthKey, -offset));
  }
  return months;
}

function calculateMonthHistory(endMonthKey, count, entries, budgets) {
  return getRecentMonthKeys(endMonthKey, count).map(function (monthKey) {
    const budget = budgets[monthKey] || 0;
    const spent = sumAmounts(getEntriesForMonth(entries, monthKey), 'expense');
    return {
      monthKey: monthKey,
      budget: budget,
      spent: spent,
      remaining: roundMoney(budget - spent)
    };
  });
}


/* ---------- Filtering and search (Summary page) ---------- */

// filters = { month: 'all' | 'YYYY-MM', type: 'all' | 'expense' | 'income',
//             category: 'all' | category id, search: text }
function filterEntries(entries, filters) {
  const searchText = filters.search.trim().toLowerCase();

  return entries.filter(function (entry) {
    if (filters.month !== 'all' && getMonthKey(entry.date) !== filters.month) {
      return false;
    }
    if (filters.type !== 'all' && entry.type !== filters.type) {
      return false;
    }
    if (filters.category !== 'all' && entry.category !== filters.category) {
      return false;
    }
    if (searchText !== '') {
      const searchableText = (entry.description + ' ' + entry.note + ' ' +
        getCategory(entry.category).name).toLowerCase();
      if (!searchableText.includes(searchText)) {
        return false;
      }
    }
    return true;
  });
}
