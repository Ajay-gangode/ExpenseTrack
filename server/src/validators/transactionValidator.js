const { z } = require('zod');
const { TYPES, CATEGORIES, ALL_CATEGORIES } = require('../config/constants');

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Turns a string into a Date. Returns an Invalid Date for impossible calendar
 * days such as 2026-02-31 (JavaScript would otherwise roll them over silently).
 */
function parseDate(value) {
  if (typeof value !== 'string') return value;
  const text = value.trim();
  if (!text) return text;
  const date = new Date(text);
  if (DATE_ONLY.test(text) && !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) !== text) {
    return new Date(NaN);
  }
  return date;
}

const title = z
  .string({ required_error: 'Title is required', invalid_type_error: 'Title must be text' })
  .trim()
  .min(2, 'Title must be at least 2 characters')
  .max(80, 'Title must be at most 80 characters');

const amount = z
  .preprocess(
    (value) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value),
    z
      .number({ required_error: 'Amount is required', invalid_type_error: 'Amount must be a valid number' })
      .finite('Amount must be a finite number')
      .gt(0, 'Amount must be greater than 0')
      .max(1_000_000_000, 'Amount is too large')
  )
  .transform((value) => Math.round(value * 100) / 100) // two decimal places
  .refine((value) => value > 0, 'Amount must be at least 0.01');

const type = z.enum(TYPES, {
  errorMap: (_issue, ctx) => ({
    message: ctx.data === undefined ? 'Type is required' : 'Type must be either income or expense',
  }),
});

const category = z
  .string({ required_error: 'Category is required', invalid_type_error: 'Category must be text' })
  .trim()
  .min(1, 'Category is required');

const date = z
  .preprocess(
    parseDate,
    z.date({
      errorMap: (_issue, ctx) => ({
        message: ctx.data === undefined ? 'Date is required' : 'Date must be a valid date',
      }),
    })
  )
  .refine((value) => value.getUTCFullYear() >= 1970 && value.getUTCFullYear() <= 2100, 'Date is out of range');

const note = z.preprocess(
  (value) => (value === undefined || value === null ? '' : value),
  z.string({ invalid_type_error: 'Note must be text' }).trim().max(250, 'Note must be at most 250 characters')
);

/** Body of POST /transactions and PUT /transactions/:id. */
const transactionSchema = z
  .object({ title, amount, type, category, date, note })
  .superRefine((data, ctx) => {
    if (data.category && !CATEGORIES[data.type].includes(data.category)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['category'],
        message: `Category "${data.category}" is not valid for ${data.type} transactions`,
      });
    }
  });

const dateOnly = z
  .string()
  .regex(DATE_ONLY, 'Date filters must use the YYYY-MM-DD format')
  .refine((value) => !Number.isNaN(parseDate(value).getTime()), 'Date filter is not a real calendar date');

/** Query string of GET /transactions. Empty values (?type=) are treated as "not provided". */
const listQuerySchema = z.preprocess(
  (query) => Object.fromEntries(Object.entries(query || {}).filter(([, value]) => value !== '')),
  z
    .object({
      type: z.enum(TYPES, { errorMap: () => ({ message: 'type filter must be income or expense' }) }).optional(),
      category: z
        .enum(ALL_CATEGORIES, { errorMap: () => ({ message: 'category filter is not a supported category' }) })
        .optional(),
      search: z.string().trim().max(80, 'Search text must be at most 80 characters').optional(),
      from: dateOnly.optional(),
      to: dateOnly.optional(),
    })
    .superRefine((data, ctx) => {
      if (data.from && data.to && data.from > data.to) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['from'],
          message: '"from" date must not be after "to" date',
        });
      }
    })
);

module.exports = { transactionSchema, listQuerySchema, parseDate };
