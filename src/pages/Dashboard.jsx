import { portfolio, blueprint, cache } from '../state/store';

export function Dashboard() {
  const p = portfolio.value;
  const bp = blueprint.value;
  const totalValue = p.holdings.reduce((sum, h) => {
    const quote = cache.value.quotes[h.symbol];
    return sum + (quote ? quote.price * h.shares : h.avgCost * h.shares);
  }, 0) + p.cashBalance;

  const stepsComplete = Object.values(bp.steps).filter((s) => s.complete).length;

  return (
    <div>
      <h1 class="page-title">Dashboard</h1>
      <p class="page-subtitle">Your investing command center</p>

      {/* Portfolio Summary */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Portfolio Value</span>
        </div>
        <div class="value-large">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        {p.holdings.length === 0 && (
          <p class="text-sm text-muted mt-sm">Add holdings in the Portfolio tab to get started.</p>
        )}
      </div>

      {/* Market Pulse */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Market Pulse</span>
          <span class="text-xs text-muted">Live data coming in Phase 2</span>
        </div>
        <div class="flex gap-sm" style={{ flexWrap: 'wrap' }}>
          {['SPY', 'QQQ', 'DIA', 'IWM'].map((idx) => (
            <div key={idx} class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
              <div class="text-xs text-muted">{idx}</div>
              <div class="value-small neutral">--</div>
            </div>
          ))}
        </div>
      </div>

      {/* Blueprint Progress */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">7-Step Blueprint</span>
          <span class="badge badge-blue">{stepsComplete}/7</span>
        </div>
        <div style={{ background: 'var(--bg-input)', borderRadius: '4px', height: '8px', overflow: 'hidden' }}>
          <div
            style={{
              width: `${(stepsComplete / 7) * 100}%`,
              height: '100%',
              background: 'var(--accent-blue)',
              borderRadius: '4px',
              transition: 'width 0.3s'
            }}
          />
        </div>
        <p class="text-xs text-muted mt-sm">
          {stepsComplete === 0
            ? 'Start your journey in the Blueprint section.'
            : `${stepsComplete} of 7 steps complete. Keep going.`}
        </p>
      </div>

      {/* Macro Briefing */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Macro Briefing</span>
        </div>
        <button class="btn btn-ghost w-full">
          Run McKinsey Macro Analysis
        </button>
      </div>
    </div>
  );
}
