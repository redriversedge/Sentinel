import { signal } from '@preact/signals';
import { updateState } from '../state/store';
import { showToast } from './Toast';

const step = signal(0);

export function SetupWizard() {
  const currentStep = step.value;

  const completeSetup = () => {
    updateState({ setupComplete: true, initialized: true });
    showToast('Welcome to Sentinel');
  };

  return (
    <div class="overlay">
      <div class="overlay-content">
        {currentStep === 0 && (
          <div>
            <h2 class="page-title" style={{ textAlign: 'center', marginBottom: '8px' }}>Welcome to Sentinel</h2>
            <p class="text-muted text-center mb-lg">
              Your world-class investing command center.
              Built on the philosophies of Ian Dunlap, Troy Millings, and Rashad Bilal.
            </p>
            <div style={{ textAlign: 'center', margin: '24px 0' }}>
              <svg viewBox="0 0 100 100" width="80" height="80" fill="none" stroke="var(--accent-blue)" stroke-width="2">
                <circle cx="50" cy="40" r="12" />
                <path d="M25 55 Q50 20 75 55" />
                <path d="M30 58 Q50 30 70 58" />
                <path d="M40 65 L50 80 L60 65" />
              </svg>
            </div>
            <p class="text-sm text-muted text-center mb-lg">
              Discipline. Patience. Sharp-eyed investing.
            </p>
            <button class="btn btn-primary w-full" onClick={() => { step.value = 1; }}>
              Get Started
            </button>
          </div>
        )}
        {currentStep === 1 && (
          <div>
            <h2 class="page-title mb-sm">API Keys (Optional)</h2>
            <p class="text-sm text-muted mb-lg">
              Add API keys for live market data. You can skip this and add them later in Settings.
            </p>
            <div class="mb-md">
              <label class="label">Alpha Vantage API Key</label>
              <input
                class="input"
                type="text"
                placeholder="Free at alphavantage.co"
                id="setup-av-key"
              />
            </div>
            <div class="mb-md">
              <label class="label">Polygon.io API Key</label>
              <input
                class="input"
                type="text"
                placeholder="Free at polygon.io"
                id="setup-polygon-key"
              />
            </div>
            <div class="mb-md">
              <label class="label">Claude API Key (for AI Advisor)</label>
              <input
                class="input"
                type="password"
                placeholder="From console.anthropic.com"
                id="setup-claude-key"
              />
            </div>
            <div class="flex gap-sm mt-lg">
              <button class="btn btn-ghost" style={{ flex: 1 }} onClick={completeSetup}>
                Skip for Now
              </button>
              <button
                class="btn btn-primary"
                style={{ flex: 1 }}
                onClick={() => {
                  const av = document.getElementById('setup-av-key')?.value || '';
                  const pg = document.getElementById('setup-polygon-key')?.value || '';
                  const cl = document.getElementById('setup-claude-key')?.value || '';
                  updateState({
                    api: { alphaVantageKey: av, polygonKey: pg, connected: !!(av || pg) },
                    prefs: { claudeApiKey: cl }
                  });
                  completeSetup();
                }}
              >
                Save & Continue
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
