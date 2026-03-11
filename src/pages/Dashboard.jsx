import { useEffect } from 'preact/hooks';
import { signal } from '@preact/signals';
import { portfolio, blueprint, cache, setTab } from '../state/store';
import { activeMode } from './Advisor';
import { fetchIndices } from '../api/market';
import { StockCard } from '../components/StockCard';

const loading = signal(false);
const error = signal(null);

export function Dashboard() {
  const p = portfolio.value;
  const bp = blueprint.value;
  const indices = cache.value.indices || {};
  const totalValue = p.holdings.reduce((sum, h) => {
    const quote = cache.value.quotes[h.symbol];
    return sum + (quote ? quote.price * h.shares : h.avgCost * h.shares);
  }, 0) + p.cashBalance;

  const stepsComplete = Object.values(bp.steps).filter((s) => s.complete).length;

  useEffect(() => {
    const loadIndices = async () => {
      loading.value = true;
      error.value = null;
      try {
        await fetchIndices();
      } catch (e) {
        error.value = e.message;
      } finally {
        loading.value = false;
      }
    };
    loadIndices();
  }, []);

  const indexLabels = { SPY: 'S&P 500', QQQ: 'NASDAQ 100', DIA: 'Dow Jones', IWM: 'Russell 2000' };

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
          {loading.value && <div class="spinner" />}
          {error.value && <span class="text-xs loss">Offline</span>}
        </div>
        <div class="flex gap-sm" style={{ flexWrap: 'wrap' }}>
          {['SPY', 'QQQ', 'DIA', 'IWM'].map((sym) => {
            const q = indices[sym];
            return (
              <div key={sym} class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
                <div class="text-xs text-muted">{indexLabels[sym]}</div>
                <div class="value-small" style={{ color: 'var(--text-primary)' }}>
                  {q?.price != null ? q.price.toLocaleString('en-US', { minimumFractionDigits: 2 }) : '--'}
                </div>
                <div class={`text-xs ${q?.pctChange >= 0 ? 'gain' : q?.pctChange < 0 ? 'loss' : 'neutral'}`}>
                  {q?.pctChange != null ? `${q.pctChange >= 0 ? '+' : ''}${q.pctChange.toFixed(2)}%` : '--'}
                </div>
              </div>
            );
          })}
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
        <button class="btn btn-ghost w-full" onClick={() => { activeMode.value = 'mckinsey-macro'; setTab(3); }}>
          Run McKinsey Macro Analysis
        </button>
      </div>
    </div>
  );
}
