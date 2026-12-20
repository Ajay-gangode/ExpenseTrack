/** Loading, empty and error states used by the transactions section. */

export function LoadingState({ label = 'Loading transactions…' }) {
  return (
    <div className="state" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>{label}</p>
    </div>
  );
}

export function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <div className="state">
      <div className="state-icon" aria-hidden="true">
        ₹
      </div>
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {actionLabel && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="state" role="alert">
      <div className="state-icon error" aria-hidden="true">
        !
      </div>
      <h3>Something went wrong</h3>
      <p className="muted">{message}</p>
      <button type="button" className="btn btn-secondary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
