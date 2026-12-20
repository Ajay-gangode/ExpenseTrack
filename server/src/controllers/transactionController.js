const Transaction = require('../models/Transaction');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const MAX_RESULTS = 1000;

const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** GET /api/transactions?type=&category=&search=&from=&to= */
const listTransactions = asyncHandler(async (req, res) => {
  const { type, category, search, from, to } = req.valid.query;
  const filter = {};

  if (type) filter.type = type;
  if (category) filter.category = category;

  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i'); // escaped, so user input is never a regex
    filter.$or = [{ title: pattern }, { note: pattern }];
  }

  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(`${from}T00:00:00.000Z`);
    if (to) filter.date.$lte = new Date(`${to}T23:59:59.999Z`);
  }

  const transactions = await Transaction.find(filter).sort({ date: -1, createdAt: -1 }).limit(MAX_RESULTS);
  res.status(200).json({ success: true, count: transactions.length, data: transactions });
});

/** GET /api/transactions/:id */
const getTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findById(req.params.id);
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  res.status(200).json({ success: true, data: transaction });
});

/** POST /api/transactions */
const createTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.create(req.valid.body);
  res.status(201).json({ success: true, data: transaction });
});

/** PUT /api/transactions/:id */
const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findByIdAndUpdate(req.params.id, req.valid.body, {
    new: true,
    runValidators: true,
  });
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  res.status(200).json({ success: true, data: transaction });
});

/** DELETE /api/transactions/:id */
const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findByIdAndDelete(req.params.id);
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  res.status(200).json({ success: true, message: 'Transaction deleted', data: transaction });
});

/**
 * GET /api/summary
 * Totals are calculated by MongoDB aggregation, never taken from the browser.
 */
const getSummary = asyncHandler(async (_req, res) => {
  const [totalsByType, expenseByCategory] = await Promise.all([
    Transaction.aggregate([{ $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Transaction.aggregate([
      { $match: { type: 'expense' } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]),
  ]);

  const pick = (type) => totalsByType.find((row) => row._id === type) || { total: 0, count: 0 };
  const income = pick('income');
  const expense = pick('expense');

  res.status(200).json({
    success: true,
    data: {
      totalIncome: round2(income.total),
      totalExpenses: round2(expense.total),
      balance: round2(income.total - expense.total),
      transactionCount: income.count + expense.count,
      expenseByCategory: expenseByCategory.map((row) => ({ category: row._id, total: round2(row.total) })),
    },
  });
});

module.exports = {
  listTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getSummary,
};
