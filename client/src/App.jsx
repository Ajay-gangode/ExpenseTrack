import { useCallback, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import AboutDialog from './components/AboutDialog.jsx';
import Dashboard from './pages/Dashboard.jsx';

/** Application shell: sidebar + main content area. There is only one page, so no router is needed. */
export default function App() {
  const [aboutOpen, setAboutOpen] = useState(false);
  const closeAbout = useCallback(() => setAboutOpen(false), []);

  return (
    <div className="app-shell">
      <Sidebar onOpenAbout={() => setAboutOpen(true)} />
      <main className="main" id="dashboard">
        <Dashboard />
      </main>
      {aboutOpen && <AboutDialog onClose={closeAbout} />}
    </div>
  );
}
