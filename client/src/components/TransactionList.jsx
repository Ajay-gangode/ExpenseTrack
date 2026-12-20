import { formatDate, formatINR } from '../utils/format.js';

function Amount({ transaction }) {
  const isIncome = transaction.type === 'income';
  return (
    <span className={`amount ${isIncome ? 'income' : 'expense'}`}>
      {isIncome ? '+' : '−'}
      {formatINR(transaction.amount)}
    </span>
  );
}

function TypeBadge({ type }) {
  return <span className={`badge badge-${type}`}>{type === 'income' ? 'Income' : 'Expense'}</span>;
}

function Actions({ transaction, onEdit, onDelete }) {
  return (
    <div className="row-actions">
      <button type="button" className="btn btn-small btn-secondary" onClick={() => onEdit(transaction)}>
        Edit
      </button>
      <button type="button" className="btn btn-small btn-danger-outline" onClick={() => onDelete(transaction)}>
        Delete
      </button>
    </div>
  );
}

/** A table on desktop and stacked cards on mobile (switched with CSS). */
export default function TransactionList({ transactions, onEdit, onDelete }) {
  return (
    <>
      <div className="table-wrap">
        <table className="tx-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Title</th>
              <th>Category</th>
              <th>Type</th>
              <th className="num">Amount</th>
              <th className="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx._id}>
                <td className="nowrap">{formatDate(tx.date)}</td>
                <td>
                  <div className="tx-title">{tx.title}</div>
                  {tx.note && <div className="tx-note">{tx.note}</div>}
                </td>
                <td>{tx.category}</td>
                <td>
                  <TypeBadge type={tx.type} />
                </td>
                <td className="num nowrap">
                  <Amount transaction={tx} />
                </td>
                <td className="actions-col">
                  <Actions transaction={tx} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="tx-cards">
        {transactions.map((tx) => (
          <li key={tx._id} className="tx-card">
            <div className="tx-card-top">
              <div>
                <div className="tx-title">{tx.title}</div>
                <div className="muted small">
                  {formatDate(tx.date)} · {tx.category}
                </div>
              </div>
              <Amount transaction={tx} />
            </div>
            {tx.note && <div className="tx-note">{tx.note}</div>}
            <div className="tx-card-bottom">
              <TypeBadge type={tx.type} />
              <Actions transaction={tx} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
