import { formatINR } from '../utils/format.js';

/** Total income, total expenses and balance. All numbers come from GET /api/summary. */
export default function SummaryCards({ summary, loading }) {
  const show = (value) => (summary ? formatINR(value) : loading ? '…' : '—');
  const balance = summary?.balance ?? 0;

  return (
    <section className="summary-grid" aria-label="Summary">
      <article className="card summary-card">
        <span className="summary-label">Total income</span>
        <strong className="summary-value income">{show(summary?.totalIncome)}</strong>
      </article>
      <article className="card summary-card">
        <span className="summary-label">Total expenses</span>
        <strong className="summary-value expense">{show(summary?.totalExpenses)}</strong>
      </article>
      <article className="card summary-card summary-balance">
        <span className="summary-label">Balance</span>
        <strong className={`summary-value ${summary && balance < 0 ? 'expense' : ''}`}>{show(balance)}</strong>
      </article>
    </section>
  );
}
