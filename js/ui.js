/*
 * ui.js
 * Interface pieces shared by all three pages: page setup, toast messages,
 * the confirm dialog, the footer data buttons, and small HTML builders
 * for entry lists and category bars.
 */

const TRASH_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
  '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/>' +
  '<path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/></svg>';

const FLASH_KEY = 'budgetPlanner.flash';


/* ---------- Page setup (called first by every page) ---------- */

function setupPage() {
  initStorage();
  setupDataButtons();
  showFlashMessage();
}


/* ---------- Toast messages ---------- */

let toastTimer = null;

// Shows a short message at the bottom of the screen for about 3 seconds
function showToast(message, tone) {
  const toast = document.getElementById('toast');
  if (!toast) {
    return;
  }
  toast.textContent = message;
  toast.dataset.tone = tone || 'success';
  toast.classList.add('is-visible');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove('is-visible');
  }, 3200);
}

// A message that should appear after the page reloads
function setFlashMessage(message) {
  try {
    sessionStorage.setItem(FLASH_KEY, message);
  } catch (error) {
    // Without session storage the message is simply skipped
  }
}

function showFlashMessage() {
  try {
    const message = sessionStorage.getItem(FLASH_KEY);
    if (message) {
      sessionStorage.removeItem(FLASH_KEY);
      showToast(message);
    }
  } catch (error) {
    // Nothing to show
  }
}


/* ---------- Confirm dialog ---------- */

// Opens the <dialog> on the page and resolves to true if the user confirms.
// Usage: confirmAction({ title, message, confirmLabel }).then(function (ok) { ... })
function confirmAction(options) {
  const dialog = document.getElementById('confirmDialog');
  document.getElementById('confirmTitle').textContent = options.title;
  document.getElementById('confirmMessage').textContent = options.message;
  document.getElementById('confirmButton').textContent = options.confirmLabel;

  // Very old browsers have no <dialog>: fall back to the built-in confirm box
  if (typeof dialog.showModal !== 'function') {
    return Promise.resolve(window.confirm(options.title + '\n\n' + options.message));
  }

  return new Promise(function (resolve) {
    dialog.returnValue = '';
    dialog.addEventListener('close', function () {
      resolve(dialog.returnValue === 'confirm');
    }, { once: true });
    dialog.showModal();
  });
}


/* ---------- Footer: load sample data or clear everything ---------- */

function setupDataButtons() {
  const sampleButton = document.getElementById('loadSampleData');
  const clearButton = document.getElementById('clearData');

  sampleButton.addEventListener('click', function () {
    confirmAction({
      title: 'Load sample data?',
      message: 'This replaces all your entries and budgets with six months of sample data.',
      confirmLabel: 'Load sample data'
    }).then(function (confirmed) {
      if (confirmed) {
        loadSampleData();
        setFlashMessage('Sample data loaded');
        window.location.reload();
      }
    });
  });

  clearButton.addEventListener('click', function () {
    confirmAction({
      title: 'Clear all data?',
      message: 'This deletes every entry and budget saved in this browser. You can load the sample data again later.',
      confirmLabel: 'Clear all data'
    }).then(function (confirmed) {
      if (confirmed) {
        clearAllData();
        setFlashMessage('All data cleared');
        window.location.reload();
      }
    });
  });
}


/* ---------- HTML builders ---------- */

// One entry in a list. options.balanceAfter shows what was left after an
// expense; options.showDelete adds a delete button.
function createEntryItemHtml(entry, options) {
  const settings = options || {};
  const category = getCategory(entry.category);
  const dateParts = entry.date.split('-').map(Number);
  const amountClass = entry.type === 'income' ? 'amount-income' : 'amount-expense';

  let balanceHtml = '';
  if (settings.balanceAfter !== undefined && entry.type === 'expense') {
    const isOver = settings.balanceAfter < 0;
    balanceHtml =
      '<span class="entry-after' + (isOver ? ' is-over' : '') + '">' +
      formatMoney(settings.balanceAfter) + (isOver ? ' over budget' : ' left') +
      '</span>';
  }

  let deleteHtml = '';
  if (settings.showDelete) {
    deleteHtml =
      '<button type="button" class="icon-button delete-button" data-delete-id="' + escapeHtml(entry.id) +
      '" aria-label="Delete ' + escapeHtml(entry.description) + '">' + TRASH_ICON + '</button>';
  }

  return `
    <li class="entry-item">
      <time class="entry-date" datetime="${entry.date}">
        <span class="entry-day">${dateParts[2]}</span>
        <span class="entry-month">${MONTH_NAMES[dateParts[1] - 1].slice(0, 3)}</span>
      </time>
      <div class="entry-main">
        <p class="entry-title">${escapeHtml(entry.description)}</p>
        <p class="entry-meta">
          <span class="tag" style="--tag-color: ${category.color}">${escapeHtml(category.name)}</span>
        </p>
      </div>
      <div class="entry-end">
        <p class="entry-amount ${amountClass}">${formatSignedAmount(entry)}${balanceHtml}</p>
        ${deleteHtml}
      </div>
    </li>`;
}

// A list of categories with a bar showing each one's share of the total
function createCategoryBarsHtml(categoryTotals) {
  return categoryTotals.map(function (item) {
    const width = Math.max(item.percent, 1).toFixed(1);
    return `
      <li class="category-bar" style="--bar-color: ${item.category.color}">
        <div class="category-bar-head">
          <span class="category-name">
            <span class="category-swatch" aria-hidden="true"></span>${escapeHtml(item.category.name)}
          </span>
          <span class="category-value"><strong>${formatMoney(item.total)}</strong> (${Math.round(item.percent)}%)</span>
        </div>
        <div class="category-track" aria-hidden="true">
          <div class="category-fill" style="width: ${width}%"></div>
        </div>
      </li>`;
  }).join('');
}

// A single list item shown when a list has nothing in it
function createEmptyListHtml(message) {
  return '<li class="list-empty">' + message + '</li>';
}
