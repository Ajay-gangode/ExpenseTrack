import { ALL_CATEGORIES, CATEGORIES, EMPTY_FILTERS } from '../utils/constants.js';

/** Search box plus type, category and date-range filters. */
export default function TransactionFilters({ filters, onChange }) {
  const categoryOptions = filters.type ? CATEGORIES[filters.type] : ALL_CATEGORIES;
  const hasFilters = Object.values(filters).some(Boolean);

  const update = (name, value) => {
    const next = { ...filters, [name]: value };
    // Drop the category if it does not belong to the newly selected type.
    if (name === 'type' && next.category && value && !CATEGORIES[value].includes(next.category)) next.category = '';
    onChange(next);
  };

  return (
    <div className="filters">
      <div className="filter search">
        <label htmlFor="f-search">Search</label>
        <input
          id="f-search"
          type="search"
          placeholder="Search title or note…"
          value={filters.search}
          maxLength={80}
          onChange={(e) => update('search', e.target.value)}
        />
      </div>

      <div className="filter">
        <label htmlFor="f-type">Type</label>
        <select id="f-type" value={filters.type} onChange={(e) => update('type', e.target.value)}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>

      <div className="filter">
        <label htmlFor="f-category">Category</label>
        <select id="f-category" value={filters.category} onChange={(e) => update('category', e.target.value)}>
          <option value="">All categories</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="filter">
        <label htmlFor="f-from">From</label>
        <input id="f-from" type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => update('from', e.target.value)} />
      </div>

      <div className="filter">
        <label htmlFor="f-to">To</label>
        <input id="f-to" type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => update('to', e.target.value)} />
      </div>

      {hasFilters && (
        <button type="button" className="btn btn-ghost clear-btn" onClick={() => onChange({ ...EMPTY_FILTERS })}>
          Clear filters
        </button>
      )}
    </div>
  );
}
