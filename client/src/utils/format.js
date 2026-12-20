const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** 1200 -> "₹1,200.00" (amounts are stored as plain numbers, only formatted for display). */
export const formatINR = (value) => inr.format(Number(value) || 0);

// Dates are stored at UTC midnight, so they are always displayed in UTC to avoid off-by-one days.
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** ISO string -> "YYYY-MM-DD" for <input type="date">. */
export const toDateInput = (iso) => new Date(iso).toISOString().slice(0, 10);

/** Today's date in the user's local time zone as "YYYY-MM-DD". */
export function todayISO() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export const formatLongDate = (date = new Date()) =>
  date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
