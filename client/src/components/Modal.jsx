import { useEffect, useRef } from 'react';

/** Accessible modal shell: closes on Escape or backdrop click, locks page scroll while open. */
export default function Modal({ title, onClose, children, labelledBy = 'modal-title', closeDisabled = false }) {
  const panelRef = useRef(null);

  // Keep the latest props in a ref so the effect below runs only once per open
  // (otherwise every re-render of the parent would re-focus the dialog while typing).
  const latest = useRef({ onClose, closeDisabled });
  latest.current = { onClose, closeDisabled };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !latest.current.closeDisabled) latest.current.onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Focus the dialog itself unless a field inside it (autoFocus) already has focus.
    if (panelRef.current && !panelRef.current.contains(document.activeElement)) {
      panelRef.current.focus();
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !closeDisabled) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1} ref={panelRef}>
        <div className="modal-header">
          <h2 id={labelledBy}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose} disabled={closeDisabled}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
