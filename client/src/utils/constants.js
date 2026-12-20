// Keep these lists in sync with server/src/config/constants.js
export const TYPES = ['income', 'expense'];

export const CATEGORIES = {
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Education', 'Health', 'Entertainment', 'Other'],
  income: ['Salary', 'Freelance', 'Business', 'Gift', 'Other'],
};

export const ALL_CATEGORIES = [...new Set([...CATEGORIES.expense, ...CATEGORIES.income])];

export const EMPTY_FILTERS = { search: '', type: '', category: '', from: '', to: '' };
