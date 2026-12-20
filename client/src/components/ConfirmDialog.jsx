import Modal from './Modal.jsx';
import { formatINR } from '../utils/format.js';

/** Asks for confirmation before the destructive delete action. */
export default function ConfirmDialog({ transaction, pending, onConfirm, onCancel }) {
  return (
    <Modal title="Delete transaction?" onClose={onCancel} labelledBy="confirm-title" closeDisabled={pending}>
      <div className="modal-body">
        <p>
          This will permanently delete <strong>{transaction.title}</strong> ({formatINR(transaction.amount)}). This
          cannot be undone.
        </p>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={pending}>
          {pending ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
