const TYPES = ['income', 'expense'];

const CATEGORIES = {
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other'],
  income: ['Salary', 'Freelance', 'Business', 'Gift', 'Other'],
};

// Every category that can exist in the database (union of both lists, no duplicates).
const ALL_CATEGORIES = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];

module.exports = { TYPES, CATEGORIES, ALL_CATEGORIES };
