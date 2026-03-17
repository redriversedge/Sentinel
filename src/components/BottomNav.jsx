import { currentTab, setTab } from '../state/store';

const TABS = [
  { id: 0, label: 'Home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1' },
  { id: 1, label: 'Research', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
  { id: 2, label: 'Portfolio', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  { id: 3, label: 'Advisor', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
  { id: 4, label: 'More', icon: 'M4 6h16M4 12h16M4 18h16' }
];

export function BottomNav() {
  const active = currentTab.value;

  return (
    <nav class="bottom-nav">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          class={`nav-btn ${active === tab.id ? 'active' : ''}`}
          onClick={() => setTab(tab.id)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d={tab.icon} />
          </svg>
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
