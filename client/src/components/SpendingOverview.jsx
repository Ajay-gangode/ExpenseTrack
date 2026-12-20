import { formatINR } from '../utils/format.js';

/** Simple category breakdown of expenses, drawn with plain CSS bars (no chart library). */
export default function SpendingOverview({ categories = [], totalExpenses = 0 }) {
  return (
    <section className="card overview" aria-label="Spending overview">
      <h2 className="section-title">Spending overview</h2>

      {categories.length === 0 ? (
        <p className="muted">No expenses yet. Your spending by category will show up here.</p>
      ) : (
        <ul className="bars">
          {categories.map(({ category, total }) => {
            const percent = totalExpenses > 0 ? (total / totalExpenses) * 100 : 0;
            return (
              <li key={category} className="bar-row">
                <div className="bar-meta">
                  <span>{category}</span>
                  <span className="bar-amount">
                    {formatINR(total)} <span className="muted">· {percent.toFixed(0)}%</span>
                  </span>
                </div>
                <div className="bar-track" role="presentation">
                  <div className="bar-fill" style={{ width: `${Math.max(percent, 2)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
