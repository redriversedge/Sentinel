import { currentTab, setupComplete } from './state/store';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';
import { SetupWizard } from './components/SetupWizard';
import { SearchOverlay } from './components/SearchOverlay';
import { Dashboard } from './pages/Dashboard';
import { Markets } from './pages/Markets';
import { Portfolio } from './pages/Portfolio';
import { Advisor } from './pages/Advisor';
import { More } from './pages/More';

const PAGES = [Dashboard, Markets, Portfolio, Advisor, More];

export function App() {
  if (!setupComplete.value) {
    return <SetupWizard />;
  }

  const ActivePage = PAGES[currentTab.value] || Dashboard;

  return (
    <div class="app-layout">
      <Header />
      <main class="app-content">
        <ActivePage />
      </main>
      <BottomNav />
      <Toast />
      <SearchOverlay />
    </div>
  );
}
