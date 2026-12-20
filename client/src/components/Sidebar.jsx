function Logo() {
  return (
    <div className="logo">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 32 32" width="22" height="22">
          <path d="M8 21l5-6 4 3 6-9" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="logo-text">ExpenseTrack</span>
    </div>
  );
}

/** Left sidebar on desktop; collapses into a compact top bar on mobile (see index.css). */
export default function Sidebar({ onOpenAbout }) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="nav" aria-label="Main">
        <a className="nav-link active" href="#dashboard" aria-current="page">
          Dashboard
        </a>
        <button type="button" className="nav-link nav-button" onClick={onOpenAbout}>
          About / Help
        </button>
      </nav>
    </aside>
  );
}
