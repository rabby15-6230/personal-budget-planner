/*
 * data.js
 * Categories and the sample data that fills the planner on the first visit.
 *
 * Sample entries use "monthsAgo" and "day" instead of fixed dates, so the
 * demo always shows the current month and the five months before it.
 * storage.js turns them into real dates (YYYY-MM-DD) when it saves them.
 */

// Every entry belongs to one category. "type" says whether it is used
// for expenses or for income; "color" is used in lists and charts.
const CATEGORIES = [
  { id: 'food',          name: 'Food',               type: 'expense', color: '#D9822B' },
  { id: 'transport',     name: 'Transport',          type: 'expense', color: '#2F6FB3' },
  { id: 'rent',          name: 'Rent and hostel',    type: 'expense', color: '#7A4FA0' },
  { id: 'bills',         name: 'Bills and utilities', type: 'expense', color: '#B08A0C' },
  { id: 'mobile',        name: 'Mobile and internet', type: 'expense', color: '#3A9FC4' },
  { id: 'education',     name: 'Education',          type: 'expense', color: '#1F8A70' },
  { id: 'health',        name: 'Health',             type: 'expense', color: '#C8455B' },
  { id: 'shopping',      name: 'Shopping',           type: 'expense', color: '#B0569E' },
  { id: 'entertainment', name: 'Entertainment',      type: 'expense', color: '#8C6D46' },
  { id: 'other',         name: 'Other expense',      type: 'expense', color: '#7C8B85' },

  { id: 'allowance',     name: 'Allowance',          type: 'income',  color: '#2E8B57' },
  { id: 'tuition',       name: 'Tuition',            type: 'income',  color: '#4F9D69' },
  { id: 'salary',        name: 'Salary or part-time job', type: 'income', color: '#3C7A5A' },
  { id: 'freelance',     name: 'Freelance work',     type: 'income',  color: '#5FA37A' },
  { id: 'gift',          name: 'Gift',               type: 'income',  color: '#6BAF8C' },
  { id: 'other-income',  name: 'Other income',       type: 'income',  color: '#8FBFA3' }
];

// Monthly spending budgets for the sample months (in Taka)
const SAMPLE_BUDGETS = [
  { monthsAgo: 0, amount: 30000 },
  { monthsAgo: 1, amount: 28000 },
  { monthsAgo: 2, amount: 25000 },
  { monthsAgo: 3, amount: 26000 },
  { monthsAgo: 4, amount: 26000 },
  { monthsAgo: 5, amount: 25000 }
];

// Sample income and expenses of a student living in a Dhaka hostel
const SAMPLE_ENTRIES = [
  // This month
  { monthsAgo: 0, day: 1,  type: 'income',  description: 'Allowance from home',        category: 'allowance',     amount: 20000 },
  { monthsAgo: 0, day: 1,  type: 'expense', description: 'Hostel rent',                category: 'rent',          amount: 8000 },
  { monthsAgo: 0, day: 2,  type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2450, note: 'Rice, lentils, oil and vegetables' },
  { monthsAgo: 0, day: 3,  type: 'expense', description: 'Rickshaw and bus to campus', category: 'transport',     amount: 350 },
  { monthsAgo: 0, day: 4,  type: 'expense', description: 'Mobile recharge',            category: 'mobile',        amount: 500 },
  { monthsAgo: 0, day: 5,  type: 'income',  description: 'Tuition fee from student',   category: 'tuition',       amount: 6000, note: 'Class 8 maths, three days a week' },
  { monthsAgo: 0, day: 5,  type: 'expense', description: 'Wi-Fi bill',                 category: 'mobile',        amount: 1000 },
  { monthsAgo: 0, day: 6,  type: 'expense', description: 'Data Structures textbook',   category: 'education',     amount: 850 },
  { monthsAgo: 0, day: 7,  type: 'expense', description: 'Lunch with friends',         category: 'food',          amount: 620 },
  { monthsAgo: 0, day: 8,  type: 'expense', description: 'Pharmacy',                   category: 'health',        amount: 380, note: 'Cold medicine' },
  { monthsAgo: 0, day: 9,  type: 'expense', description: 'Electricity bill (share)',   category: 'bills',         amount: 950 },
  { monthsAgo: 0, day: 10, type: 'expense', description: 'Bus card top-up',            category: 'transport',     amount: 400 },
  { monthsAgo: 0, day: 10, type: 'expense', description: 'Winter jacket',              category: 'shopping',      amount: 2200 },
  { monthsAgo: 0, day: 11, type: 'expense', description: 'Movie night',                category: 'entertainment', amount: 450 },

  // Last month
  { monthsAgo: 1, day: 1,  type: 'income',  description: 'Allowance from home',        category: 'allowance',     amount: 20000 },
  { monthsAgo: 1, day: 1,  type: 'expense', description: 'Hostel rent',                category: 'rent',          amount: 8000 },
  { monthsAgo: 1, day: 3,  type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 3100 },
  { monthsAgo: 1, day: 5,  type: 'income',  description: 'Tuition fee from student',   category: 'tuition',       amount: 6000 },
  { monthsAgo: 1, day: 6,  type: 'expense', description: 'Mobile recharge and Wi-Fi',  category: 'mobile',        amount: 1500 },
  { monthsAgo: 1, day: 10, type: 'expense', description: 'Electricity bill (share)',   category: 'bills',         amount: 1100 },
  { monthsAgo: 1, day: 12, type: 'expense', description: 'Transport for the month',    category: 'transport',     amount: 1650 },
  { monthsAgo: 1, day: 17, type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2800 },
  { monthsAgo: 1, day: 19, type: 'expense', description: 'Doctor visit',               category: 'health',        amount: 800 },
  { monthsAgo: 1, day: 22, type: 'expense', description: 'Football turf booking',      category: 'entertainment', amount: 900 },
  { monthsAgo: 1, day: 24, type: 'expense', description: 'Printing and photocopies',   category: 'education',     amount: 600 },
  { monthsAgo: 1, day: 25, type: 'expense', description: 'Shirt for presentation',     category: 'shopping',      amount: 1400 },

  // Two months ago (spending went over the budget)
  { monthsAgo: 2, day: 1,  type: 'income',  description: 'Allowance from home',        category: 'allowance',     amount: 20000 },
  { monthsAgo: 2, day: 1,  type: 'expense', description: 'Hostel rent',                category: 'rent',          amount: 8000 },
  { monthsAgo: 2, day: 2,  type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2900 },
  { monthsAgo: 2, day: 5,  type: 'income',  description: 'Tuition fee from student',   category: 'tuition',       amount: 6000 },
  { monthsAgo: 2, day: 6,  type: 'expense', description: 'Mobile recharge and Wi-Fi',  category: 'mobile',        amount: 1500 },
  { monthsAgo: 2, day: 9,  type: 'expense', description: 'Laptop repair',              category: 'other',         amount: 7500, note: 'New keyboard and battery' },
  { monthsAgo: 2, day: 11, type: 'expense', description: 'Electricity bill (share)',   category: 'bills',         amount: 1050 },
  { monthsAgo: 2, day: 14, type: 'expense', description: 'Transport for the month',    category: 'transport',     amount: 1700 },
  { monthsAgo: 2, day: 18, type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 3000 },
  { monthsAgo: 2, day: 21, type: 'expense', description: 'Lab manual and stationery',  category: 'education',     amount: 500 },
  { monthsAgo: 2, day: 26, type: 'expense', description: 'Birthday dinner',            category: 'entertainment', amount: 600 },

  // Three months ago
  { monthsAgo: 3, day: 1,  type: 'income',  description: 'Allowance from home',        category: 'allowance',     amount: 20000 },
  { monthsAgo: 3, day: 1,  type: 'expense', description: 'Hostel rent',                category: 'rent',          amount: 8000 },
  { monthsAgo: 3, day: 3,  type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2700 },
  { monthsAgo: 3, day: 5,  type: 'income',  description: 'Tuition fee from student',   category: 'tuition',       amount: 6000 },
  { monthsAgo: 3, day: 6,  type: 'expense', description: 'Mobile recharge and Wi-Fi',  category: 'mobile',        amount: 1500 },
  { monthsAgo: 3, day: 9,  type: 'expense', description: 'Electricity bill (share)',   category: 'bills',         amount: 1200 },
  { monthsAgo: 3, day: 12, type: 'expense', description: 'Online course',              category: 'education',     amount: 1200 },
  { monthsAgo: 3, day: 14, type: 'income',  description: 'Logo design for a shop',     category: 'freelance',     amount: 3000 },
  { monthsAgo: 3, day: 15, type: 'expense', description: 'Transport for the month',    category: 'transport',     amount: 1500 },
  { monthsAgo: 3, day: 18, type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2600 },
  { monthsAgo: 3, day: 23, type: 'expense', description: 'Eye drops and vitamins',     category: 'health',        amount: 450 },
  { monthsAgo: 3, day: 27, type: 'expense', description: 'Concert ticket',             category: 'entertainment', amount: 700 },

  // Four months ago
  { monthsAgo: 4, day: 1,  type: 'income',  description: 'Allowance from home',        category: 'allowance',     amount: 20000 },
  { monthsAgo: 4, day: 1,  type: 'expense', description: 'Hostel rent',                category: 'rent',          amount: 8000 },
  { monthsAgo: 4, day: 2,  type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 3000 },
  { monthsAgo: 4, day: 5,  type: 'income',  description: 'Tuition fee from student',   category: 'tuition',       amount: 6000 },
  { monthsAgo: 4, day: 6,  type: 'expense', description: 'Mobile recharge and Wi-Fi',  category: 'mobile',        amount: 1500 },
  { monthsAgo: 4, day: 10, type: 'expense', description: 'Electricity bill (share)',   category: 'bills',         amount: 1300 },
  { monthsAgo: 4, day: 13, type: 'expense', description: 'Scientific calculator',      category: 'education',     amount: 950 },
  { monthsAgo: 4, day: 16, type: 'expense', description: 'Transport for the month',    category: 'transport',     amount: 1400 },
  { monthsAgo: 4, day: 19, type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2500 },
  { monthsAgo: 4, day: 22, type: 'expense', description: 'Gift for my sister',         category: 'other',         amount: 1200 },
  { monthsAgo: 4, day: 27, type: 'expense', description: 'Board game café',            category: 'entertainment', amount: 500 },

  // Five months ago
  { monthsAgo: 5, day: 1,  type: 'income',  description: 'Allowance from home',        category: 'allowance',     amount: 20000 },
  { monthsAgo: 5, day: 1,  type: 'expense', description: 'Hostel rent',                category: 'rent',          amount: 8000 },
  { monthsAgo: 5, day: 3,  type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2900 },
  { monthsAgo: 5, day: 5,  type: 'income',  description: 'Tuition fee from student',   category: 'tuition',       amount: 6000 },
  { monthsAgo: 5, day: 6,  type: 'expense', description: 'Mobile recharge and Wi-Fi',  category: 'mobile',        amount: 1500 },
  { monthsAgo: 5, day: 11, type: 'expense', description: 'Electricity bill (share)',   category: 'bills',         amount: 1450 },
  { monthsAgo: 5, day: 15, type: 'expense', description: 'Transport for the month',    category: 'transport',     amount: 1300 },
  { monthsAgo: 5, day: 18, type: 'expense', description: 'Groceries for the mess',     category: 'food',          amount: 2700 },
  { monthsAgo: 5, day: 21, type: 'expense', description: 'Dentist check-up',           category: 'health',        amount: 600 },
  { monthsAgo: 5, day: 26, type: 'expense', description: 'Cricket match ticket',       category: 'entertainment', amount: 400 }
];
