import Modal from './Modal.jsx';

export default function AboutDialog({ onClose }) {
  return (
    <Modal title="About ExpenseTrack" onClose={onClose} labelledBy="about-title">
      <div className="modal-body about">
        <p>
          ExpenseTrack is a small single-user tracker for income and expenses, built with the MERN stack (MongoDB
          Atlas, Express, React, Node).
        </p>
        <h3>How to use it</h3>
        <ul>
          <li>Press “Add transaction” to record income or an expense.</li>
          <li>Use the search box and filters to narrow the list by title, type, category or dates.</li>
          <li>Use Edit or Delete on any row. Deleting always asks for confirmation.</li>
          <li>The totals at the top are calculated by the server from everything you have saved.</li>
        </ul>
        <p className="muted small">This demo version has no login: all data is shared by anyone who opens the app.</p>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Got it
        </button>
      </div>
    </Modal>
  );
}
