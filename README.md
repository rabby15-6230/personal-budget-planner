# Personal Budget Planner

A responsive web app for planning a monthly budget. Set how much you want to spend each month, record income and expenses, and see straight away how much of the budget is left.

Built with HTML5, CSS3 and JavaScript for the Software Project III course. All data is saved in the browser with Local Storage, so there is no server, database or login.

![Dashboard on desktop](docs/screenshots/dashboard-desktop.png)

## Features

- **Add budget entries.** Record an expense or income with a description, amount, date, category and an optional note. The form checks every field before saving and explains what to fix.
- **Calculate the remaining budget.** Remaining budget = monthly budget − the month's expenses. The dashboard shows it with the share of the budget used, how much of the month has passed, and how much can be spent per day for the rest of the month.
- **Live preview while typing.** The entry form shows what will be left of the month's budget after the amount being typed, and warns when it would go over.
- **Monthly budgets.** Set a budget for the current month, the five months before it or the next two months.
- **Running balance.** Each expense in the month list shows how much of the budget was left after it.
- **Filter and search.** Filter the Summary by month, type and category, and search descriptions and notes while typing. All totals are recalculated for the entries shown.
- **Charts.** Spending by category, and budget against spending for the last six months.
- **Delete entries** after a confirmation dialog. Every total updates at once.
- **Export to CSV** for Excel or Google Sheets.
- **Sample data.** Six months of sample entries load on the first visit. Buttons in the footer load them again or clear everything.
- **Responsive.** Works on desktop, tablet and mobile. On phones the navigation becomes a bottom tab bar.

## Pages

| Page | File | What it does |
|---|---|---|
| Dashboard | `index.html` | Remaining budget for a month, budget bar with a marker for today, month totals, spending by category, latest entries |
| Budget Entry | `entry.html` | Add income or expenses with validation and a live preview, set the monthly budget, list the month's entries with running balance and delete buttons |
| Summary | `summary.html` | Filters and search, totals, category breakdown, six-month comparison, table of entries with delete buttons, CSV export |

## Technologies

- **HTML5**: page structure, forms, tables and the `<dialog>` element
- **CSS3**: custom properties, Flexbox, Grid and media queries
- **JavaScript (ES6)**: DOM updates, events, form validation and calculations
- **Local Storage**: saves entries and budgets in the browser
- **Git and GitHub**: version control
- **Anek Bangla** variable font, bundled in `assets/fonts` (SIL Open Font License, see `assets/fonts/OFL.txt`)

No frameworks, libraries or build tools are needed.

## How to run

The app runs on any local web server.

**Option 1: VS Code and Live Server**

1. Open the project folder in Visual Studio Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

**Option 2: Python**

```bash
cd personal-budget-planner
python -m http.server 8000
```

Then open <http://localhost:8000> in a browser.

**Option 3: Node.js**

```bash
cd personal-budget-planner
npx serve .
```

Opening `index.html` directly by double-clicking also works, but a local server is recommended.

The planner starts with sample data. To start empty, click **Clear all data** at the bottom of any page.

## Project structure

```
personal-budget-planner/
├── index.html          Dashboard page
├── entry.html          Budget Entry page
├── summary.html        Summary page
├── css/
│   └── style.css       All styles, including the responsive rules
├── js/
│   ├── data.js         Categories and sample data
│   ├── helpers.js      Money, date and text helpers
│   ├── storage.js      Local Storage: load, save, add and delete
│   ├── budget.js       Calculations: totals, remaining budget, filters
│   ├── ui.js           Shared toast, dialog and list builders
│   ├── dashboard.js    Dashboard page
│   ├── entry.js        Budget Entry page
│   └── summary.js      Summary page
├── assets/
│   ├── images/         Logo, favicon and illustrations (SVG)
│   └── fonts/          Anek Bangla font files and licence
└── docs/
    └── screenshots/    Screenshots used in this README
```

## How the data is stored

Local Storage holds two keys, each saved as JSON text.

`budgetPlanner.entries` is an array of entries:

```json
{
  "id": "entry-m4k2x1-a9f3c",
  "type": "expense",
  "description": "Groceries for the mess",
  "category": "food",
  "amount": 2450,
  "date": "2026-12-02",
  "note": "Rice, lentils, oil and vegetables"
}
```

`budgetPlanner.budgets` holds the budget of each month:

```json
{ "2026-12": 30000, "2026-11": 28000 }
```

## Screenshots

**Budget Entry**, with the live preview of the remaining budget:

![Budget Entry page](docs/screenshots/entry-desktop.png)

**Summary**, with filters, charts and the table of entries:

![Summary page](docs/screenshots/summary-desktop.png)

**Mobile**:

<p>
  <img src="docs/screenshots/dashboard-mobile.png" alt="Dashboard on a phone" width="250">
  <img src="docs/screenshots/entry-mobile.png" alt="Budget Entry on a phone" width="250">
  <img src="docs/screenshots/summary-mobile.png" alt="Summary on a phone" width="250">
</p>
## Acknowledgments & References
- [W3Schools](https://www.w3schools.com) - HTML, CSS, and JavaScript tutorials
- [Google Fonts](https://fonts.google.com) - fonts used in the project
- [YouTube](https://www.youtube.com) - tutorial videos
## Course

Software Project III
