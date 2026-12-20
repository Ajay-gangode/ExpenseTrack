import { useState } from 'react';
import Modal from './Modal.jsx';
import { CATEGORIES } from '../utils/constants.js';
import { toDateInput, todayISO } from '../utils/format.js';

const NOTE_MAX = 250;

function initialValues(transaction) {
  if (!transaction) {
    return { type: 'expense', title: '', amount: '', category: '', date: todayISO(), note: '' };
  }
  return {
    type: transaction.type,
    title: transaction.title,
    amount: String(transaction.amount),
    category: transaction.category,
    date: toDateInput(transaction.date),
    note: transaction.note || '',
  };
}

/** Client-side checks that mirror the server rules, for instant feedback. The server still validates everything. */
function validate(values) {
  const errors = {};
  const title = values.title.trim();
  const amount = Number(values.amount);

  if (!title) errors.title = 'Title is required';
  else if (title.length < 2) errors.title = 'Title must be at least 2 characters';
  else if (title.length > 80) errors.title = 'Title must be at most 80 characters';

  if (values.amount === '' || values.amount === null) errors.amount = 'Amount is required';
  else if (!Number.isFinite(amount)) errors.amount = 'Amount must be a valid number';
  else if (amount <= 0) errors.amount = 'Amount must be greater than 0';

  if (!values.category) errors.category = 'Please choose a category';
  else if (!CATEGORIES[values.type].includes(values.category)) errors.category = 'Category does not match the type';

  if (!values.date) errors.date = 'Date is required';

  if (values.note.length > NOTE_MAX) errors.note = `Note must be at most ${NOTE_MAX} characters`;
  return errors;
}

/** Create / edit form shown in a modal. `onSubmit` must return a promise and throw on failure. */
export default function TransactionForm({ transaction, onSubmit, onCancel }) {
  const isEdit = Boolean(transaction);
  const [values, setValues] = useState(() => initialValues(transaction));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const setField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const changeType = (type) => {
    setValues((current) => ({
      ...current,
      type,
      // Reset the category if it does not exist for the new type.
      category: CATEGORIES[type].includes(current.category) ? current.category : '',
    }));
    setErrors((current) => ({ ...current, category: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return; // guards against double submits

    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: values.title.trim(),
        amount: Number(values.amount),
        type: values.type,
        category: values.category,
        date: values.date,
        note: values.note.trim(),
      });
    } catch (err) {
      // Show server-side field errors inline when the API returns them.
      const fieldErrors = {};
      (err.errors || []).forEach(({ field, message }) => {
        if (field && !fieldErrors[field]) fieldErrors[field] = message;
      });
      setErrors(fieldErrors);
      setFormError(err.message || 'Could not save the transaction.');
      setSubmitting(false);
    }
  };

  const fieldClass = (name) => `field${errors[name] ? ' has-error' : ''}`;

  return (
    <Modal
      title={isEdit ? 'Edit transaction' : 'Add transaction'}
      onClose={onCancel}
      labelledBy="form-title"
      closeDisabled={submitting}
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}

          <div className="segmented" role="group" aria-label="Transaction type">
            {['expense', 'income'].map((type) => (
              <button
                key={type}
                type="button"
                className={`segment segment-${type}${values.type === type ? ' active' : ''}`}
                aria-pressed={values.type === type}
                onClick={() => changeType(type)}
                disabled={submitting}
              >
                {type === 'expense' ? 'Expense' : 'Income'}
              </button>
            ))}
          </div>

          <div className={fieldClass('title')}>
            <label htmlFor="tx-title">Title</label>
            <input
              id="tx-title"
              type="text"
              value={values.title}
              maxLength={100}
              placeholder="e.g. Grocery shopping"
              autoFocus
              onChange={(e) => setField('title', e.target.value)}
              aria-invalid={Boolean(errors.title)}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="field-row">
            <div className={fieldClass('amount')}>
              <label htmlFor="tx-amount">Amount (₹)</label>
              <input
                id="tx-amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                value={values.amount}
                placeholder="0.00"
                onChange={(e) => setField('amount', e.target.value)}
                aria-invalid={Boolean(errors.amount)}
              />
              {errors.amount && <span className="field-error">{errors.amount}</span>}
            </div>

            <div className={fieldClass('date')}>
              <label htmlFor="tx-date">Date</label>
              <input
                id="tx-date"
                type="date"
                value={values.date}
                onChange={(e) => setField('date', e.target.value)}
                aria-invalid={Boolean(errors.date)}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>
          </div>

          <div className={fieldClass('category')}>
            <label htmlFor="tx-category">Category</label>
            <select
              id="tx-category"
              value={values.category}
              onChange={(e) => setField('category', e.target.value)}
              aria-invalid={Boolean(errors.category)}
            >
              <option value="">Select a category</option>
              {CATEGORIES[values.type].map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>

          <div className={fieldClass('note')}>
            <label htmlFor="tx-note">
              Note <span className="optional">(optional)</span>
            </label>
            <textarea
              id="tx-note"
              rows={3}
              value={values.note}
              onChange={(e) => setField('note', e.target.value)}
              aria-invalid={Boolean(errors.note)}
            />
            <div className="field-meta">
              {errors.note ? <span className="field-error">{errors.note}</span> : <span />}
              <span className={values.note.length > NOTE_MAX ? 'counter over' : 'counter'}>
                {values.note.length}/{NOTE_MAX}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add transaction'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
