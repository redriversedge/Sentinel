import { moreSubPage, setMoreSubPage, goBackToMore } from '../state/store';
import { Screener } from './Screener';
import { Blueprint } from './Blueprint';
import { TradeJournal } from './TradeJournal';
import { RealEstate } from './RealEstate';
import { Watchlists } from './Watchlists';
import { Terminal } from './Terminal';
import { TopPerformers } from './TopPerformers';
import { Education } from './Education';
import { HelperTracker } from './HelperTracker';
import { AnalysisLibrary } from './AnalysisLibrary';
import { Settings } from './Settings';

const MENU_ITEMS = [
  { id: 'screener', label: 'Stock Screener', desc: 'Goldman Sachs-grade screening' },
  { id: 'blueprint', label: '7-Step Blueprint', desc: 'Dunlap investment system' },
  { id: 'journal', label: 'Trade Journal', desc: 'Log swing & micro trades' },
  { id: 'realEstate', label: 'Real Estate', desc: 'EYL 4-3-2-1 tracker' },
  { id: 'watchlists', label: 'Watchlists', desc: 'Track entry points' },
  { id: 'terminal', label: 'Terminal View', desc: 'Bloomberg-style panels' },
  { id: 'topPerformers', label: 'Top Performers', desc: 'Market leaderboards' },
  { id: 'education', label: 'Education Hub', desc: 'Philosophy & learning' },
  { id: 'helpers', label: 'Helper Tracker', desc: 'Step 7: Mentoring' },
  { id: 'analysisLibrary', label: 'Analysis Library', desc: 'All 10 Wall Street modes' },
  { id: 'settings', label: 'Settings', desc: 'API keys & preferences' }
];

const SUB_PAGES = {
  screener: Screener,
  blueprint: Blueprint,
  journal: TradeJournal,
  realEstate: RealEstate,
  watchlists: Watchlists,
  terminal: Terminal,
  topPerformers: TopPerformers,
  education: Education,
  helpers: HelperTracker,
  analysisLibrary: AnalysisLibrary,
  settings: Settings
};

export function More() {
  const sub = moreSubPage.value;

  if (sub && SUB_PAGES[sub]) {
    const SubPage = SUB_PAGES[sub];
    return (
      <div>
        <button class="btn btn-ghost btn-sm mb-md" onClick={goBackToMore}>Back</button>
        <SubPage />
      </div>
    );
  }

  return (
    <div>
      <h1 class="page-title">More</h1>
      <p class="page-subtitle">Tools, trackers, and settings</p>
      <div class="menu-grid">
        {MENU_ITEMS.map((item) => (
          <div key={item.id} class="menu-item" onClick={() => setMoreSubPage(item.id)}>
            <div class="text-sm" style={{ fontWeight: 600 }}>{item.label}</div>
            <div class="text-xs text-muted" style={{ marginTop: '4px' }}>{item.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
