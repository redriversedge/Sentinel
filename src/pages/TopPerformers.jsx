import { useEffect } from 'preact/hooks';
import { signal } from '@preact/signals';
import { cache } from '../state/store';
import { fetchSectors } from '../api/market';
import { BarChart } from '../components/BarChart';

const sectors = signal([]);
const loading = signal(false);

export function TopPerformers() {
  useEffect(() => {
    loading.value = true;
    fetchSectors().then((data) => { sectors.value = data || []; }).catch(() => {}).finally(() => { loading.value = false; });
  }, []);

  const sortedUp = [...sectors.value].sort((a, b) => (b.pctChange || 0) - (a.pctChange || 0));
  const sortedDown = [...sectors.value].sort((a, b) => (a.pctChange || 0) - (b.pctChange || 0));

  return (
    <div>
      <h1 class="page-title">Top Performers</h1>
      <p class="page-subtitle">Market leaderboards by sector performance</p>

      {loading.value && <div class="flex items-center gap-sm mb-md"><div class="spinner" /><span class="text-sm text-muted">Loading sector data...</span></div>}

      {sectors.value.length > 0 && (
        <>
          {/* Sector chart */}
          <div class="card">
            <div class="card-header">
              <span class="card-title">Sector Performance</span>
            </div>
            <BarChart
              data={sortedUp.map((s) => s.pctChange || 0)}
              labels={sortedUp.map((s) => s.name)}
              height={220}
            />
          </div>

          {/* Top gainers */}
          <div class="card">
            <div class="card-header">
              <span class="card-title">Leading Sectors</span>
              <span class="badge badge-green">Gainers</span>
            </div>
            {sortedUp.filter((s) => (s.pctChange || 0) > 0).map((s) => (
              <div key={s.etf} class="flex items-center justify-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <span class="text-sm" style={{ fontWeight: 600 }}>{s.name}</span>
                  <span class="text-xs text-muted" style={{ marginLeft: '8px' }}>{s.etf}</span>
                </div>
                <span class="text-sm mono gain">+{(s.pctChange || 0).toFixed(2)}%</span>
              </div>
            ))}
            {sortedUp.filter((s) => (s.pctChange || 0) > 0).length === 0 && (
              <p class="text-sm text-muted">No gaining sectors today.</p>
            )}
          </div>

          {/* Top losers */}
          <div class="card">
            <div class="card-header">
              <span class="card-title">Lagging Sectors</span>
              <span class="badge badge-red">Losers</span>
            </div>
            {sortedDown.filter((s) => (s.pctChange || 0) < 0).map((s) => (
              <div key={s.etf} class="flex items-center justify-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <span class="text-sm" style={{ fontWeight: 600 }}>{s.name}</span>
                  <span class="text-xs text-muted" style={{ marginLeft: '8px' }}>{s.etf}</span>
                </div>
                <span class="text-sm mono loss">{(s.pctChange || 0).toFixed(2)}%</span>
              </div>
            ))}
            {sortedDown.filter((s) => (s.pctChange || 0) < 0).length === 0 && (
              <p class="text-sm text-muted">No declining sectors today.</p>
            )}
          </div>
        </>
      )}

      {!loading.value && sectors.value.length === 0 && (
        <div class="card">
          <div class="empty-state">
            <p>Sector data loads from the market data APIs. Check your API key configuration in Settings.</p>
          </div>
        </div>
      )}
    </div>
  );
}
