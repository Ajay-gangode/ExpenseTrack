import { useEffect } from 'react';

/** Small auto-dismissing message for success / error feedback. */
export default function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onDismiss, 3500);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.kind}`} role="status" aria-live="polite">
      <span>{toast.message}</span>
      <button type="button" className="icon-btn" aria-label="Dismiss message" onClick={onDismiss}>
        ×
      </button>
    </div>
  );
}
