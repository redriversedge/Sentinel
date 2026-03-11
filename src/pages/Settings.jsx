import { state, updateState, resetState } from '../state/store';
import { showToast } from '../components/Toast';

export function Settings() {
  const s = state.value;

  const saveKey = (field, inputId) => {
    const val = document.getElementById(inputId)?.value || '';
    if (field === 'claudeApiKey') {
      updateState({ prefs: { claudeApiKey: val } });
    } else {
      updateState({ api: { [field]: val } });
    }
    showToast('Saved');
  };

  return (
    <div>
      <h1 class="page-title">Settings</h1>
      <p class="page-subtitle">API keys, preferences, and data management</p>

      <div class="card">
        <div class="card-title mb-md">API Keys</div>
        <div class="mb-md">
          <label class="label">Alpha Vantage</label>
          <div class="flex gap-sm">
            <input class="input" id="av-key" type="text" placeholder="API key" value={s.api.alphaVantageKey} />
            <button class="btn btn-ghost btn-sm" onClick={() => saveKey('alphaVantageKey', 'av-key')}>Save</button>
          </div>
        </div>
        <div class="mb-md">
          <label class="label">Polygon.io</label>
          <div class="flex gap-sm">
            <input class="input" id="pg-key" type="text" placeholder="API key" value={s.api.polygonKey} />
            <button class="btn btn-ghost btn-sm" onClick={() => saveKey('polygonKey', 'pg-key')}>Save</button>
          </div>
        </div>
        <div class="mb-md">
          <label class="label">Claude API (AI Advisor)</label>
          <div class="flex gap-sm">
            <input class="input" id="claude-key" type="password" placeholder="API key" value={s.prefs.claudeApiKey} />
            <button class="btn btn-ghost btn-sm" onClick={() => saveKey('claudeApiKey', 'claude-key')}>Save</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title mb-md">User Profile</div>
        <p class="text-sm text-muted mb-md">Used to auto-fill Wall Street analysis modes (BlackRock, Harvard, etc.)</p>
        <div class="flex gap-sm" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Age</label>
            <input class="input" type="number" placeholder="Age" value={s.prefs.userProfile.age || ''} />
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Risk Tolerance</label>
            <select class="input">
              <option value="">Select...</option>
              <option value="conservative">Conservative</option>
              <option value="moderate">Moderate</option>
              <option value="aggressive">Aggressive</option>
            </select>
          </div>
          <div style={{ flex: '1 1 200px' }}>
            <label class="label">Account Type</label>
            <select class="input">
              <option value="">Select...</option>
              <option value="taxable">Taxable</option>
              <option value="401k">401(k)</option>
              <option value="ira">IRA</option>
              <option value="roth-ira">Roth IRA</option>
            </select>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-title mb-md">Data Management</div>
        <div class="flex gap-sm">
          <button
            class="btn btn-ghost"
            onClick={() => {
              const data = JSON.stringify(state.value, null, 2);
              const blob = new Blob([data], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `sentinel-backup-${new Date().toISOString().split('T')[0]}.json`;
              a.click();
              URL.revokeObjectURL(url);
              showToast('Data exported');
            }}
          >
            Export Data
          </button>
          <button
            class="btn btn-danger"
            onClick={() => {
              if (confirm('This will erase all data. Are you sure?')) {
                resetState();
                showToast('All data cleared');
              }
            }}
          >
            Reset All Data
          </button>
        </div>
      </div>
    </div>
  );
}
