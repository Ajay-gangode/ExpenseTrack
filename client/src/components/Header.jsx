import { formatLongDate } from '../utils/format.js';

export default function Header({ onAdd }) {
  return (
    <header className="page-header">
      <div>
        <h1>Dashboard</h1>
        <p className="muted">{formatLongDate()} · Your income and spending at a glance</p>
      </div>
      <button type="button" className="btn btn-primary" onClick={onAdd}>
        + Add transaction
      </button>
    </header>
  );
}
