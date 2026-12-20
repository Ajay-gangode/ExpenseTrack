const mongoose = require('mongoose');
const { TYPES, ALL_CATEGORIES } = require('../config/constants');

const transactionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [80, 'Title must be at most 80 characters'],
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      validate: {
        validator: (value) => Number.isFinite(value) && value > 0,
        message: 'Amount must be a finite number greater than 0',
      },
    },
    type: {
      type: String,
      required: [true, 'Type is required'],
      enum: { values: TYPES, message: 'Type must be either income or expense' },
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      // The "category must match the type" rule lives in the Zod validator,
      // because schema validators cannot see other fields during updates.
      enum: { values: ALL_CATEGORIES, message: 'Unsupported category' },
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
      default: Date.now,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [250, 'Note must be at most 250 characters'],
      default: '',
    },
  },
  { timestamps: true, versionKey: false }
);

// Speeds up the default list view (newest first) and type/category filtering.
transactionSchema.index({ date: -1, createdAt: -1 });
transactionSchema.index({ type: 1, category: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
