import { useEffect } from 'preact/hooks';
import { signal } from '@preact/signals';
import { cache, portfolio, journal, watchlists } from '../state/store';
import { fetchIndices, fetchHistorical, fetchNews } from '../api/market';
import { ChartContainer } from '../components/ChartContainer';

const terminalSymbol = signal('SPY');
const chartData = signal(null);
const news = signal([]);
const loading = signal(false);

async function loadTerminalData() {
  loading.value = true;
  try {
    await fetchIndices();
    const hist = await fetchHistorical(terminalSymbol.value, '3mo');
    chartData.value = hist?.data || null;
    try {
      const newsData = await fetchNews();
      news.value = newsData?.slice(0, 10) || [];
    } catch (e) {}
  } catch (e) {
    console.error('Terminal load error:', e);
  } finally {
    loading.value = false;
  }
}

async function changeSymbol(sym) {
  terminalSymbol.value = sym;
  try {
    const hist = await fetchHistorical(sym, '3mo');
    chartData.value = hist?.data || null;
  } catch (e) {}
}

export function Terminal() {
  const indices = cache.value.indices || {};
  const p = portfolio.value;
  const j = journal.value;
  const wl = watchlists.value;
  const indexLabels = { SPY: 'S&P 500', QQQ: 'NASDAQ', DIA: 'DOW', IWM: 'R2K' };

  useEffect(() => { loadTerminalData(); }, []);

  return (
    <div>
      <h1 class="page-title">Terminal</h1>
      <p class="page-subtitle">Bloomberg-style command center (best on desktop)</p>

      {/* Ticker tape */}
      <div class="card" style={{ padding: '8px 14px' }}>
        <div class="flex gap-md items-center" style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
          {['SPY', 'QQQ', 'DIA', 'IWM'].map((sym) => {
            const q = indices[sym];
            return (
              <div key={sym} class="flex items-center gap-xs" style={{ cursor: 'pointer' }} onClick={() => changeSymbol(sym)}>
                <span class="text-xs" style={{ fontWeight: terminalSymbol.value === sym ? 700 : 400, color: terminalSymbol.value === sym ? 'var(--accent-blue)' : 'var(--text-secondary)' }}>
                  {indexLabels[sym]}
                </span>
                <span class="text-xs mono" style={{ color: 'var(--text-primary)' }}>
                  {q?.price?.toFixed(2) || '--'}
                </span>
                <span class={`text-xs mono ${q?.pctChange >= 0 ? 'gain' : q?.pctChange < 0 ? 'loss' : ''}`}>
                  {q?.pctChange != null ? `${q.pctChange >= 0 ? '+' : ''}${q.pctChange.toFixed(2)}%` : ''}
                </span>
              </div>
            );
          })}
          {loading.value && <div class="spinner" />}
        </div>
      </div>

      {/* Terminal grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '12px', marginTop: '12px' }}>
        {/* Chart panel */}
        <div class="card" style={{ gridColumn: 'span 1' }}>
          <div class="card-header">
            <span class="card-title">{terminalSymbol.value} - 3M</span>
          </div>
          {chartData.value && chartData.value.length > 0 ? (
            <ChartContainer data={chartData.value} type="candlestick" height={300} />
          ) : (
            <div class="empty-state" style={{ minHeight: '200px' }}><p>Loading chart...</p></div>
          )}
        </div>

        {/* Watchlist panel */}
        <div class="card">
          <div class="card-header">
            <span class="card-title">Watchlist</span>
          </div>
          {wl.length > 0 && wl[0].symbols.length > 0 ? (
            <div class="table-scroll">
              <table class="data-table">
                <thead><tr><th>Sym</th><th>Quick</th><th>Swing</th><th>Load</th></tr></thead>
                <tbody>
                  {wl[0].symbols.slice(0, 10).map((s) => (
                    <tr key={s.symbol} style={{ cursor: 'pointer' }} onClick={() => changeSymbol(s.symbol)}>
                      <td style={{ fontWeight: 600 }}>{s.symbol}</td>
                      <td>{s.quickEntry ? `$${s.quickEntry.toFixed(0)}` : '--'}</td>
                      <td>{s.swingEntry ? `$${s.swingEntry.toFixed(0)}` : '--'}</td>
                      <td>{s.loadTheBoat ? `$${s.loadTheBoat.toFixed(0)}` : '--'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p class="text-sm text-muted">Add stocks to your first watchlist to see them here.</p>
          )}
        </div>

        {/* Holdings panel */}
        <div class="card">
          <div class="card-header">
            <span class="card-title">Holdings</span>
            <span class="badge badge-blue">{p.holdings.length}</span>
          </div>
          {p.holdings.length > 0 ? (
            p.holdings.slice(0, 8).map((h) => {
              const q = cache.value.quotes[h.symbol];
              const price = q?.price || h.avgCost;
              const pl = ((price - h.avgCost) / h.avgCost * 100);
              return (
                <div key={h.id} class="flex items-center justify-between" style={{ padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                  <span class="text-sm" style={{ fontWeight: 600 }}>{h.symbol}</span>
                  <span class={`text-xs mono ${pl >= 0 ? 'gain' : 'loss'}`}>{pl >= 0 ? '+' : ''}{pl.toFixed(1)}%</span>
                </div>
              );
            })
          ) : (
            <p class="text-sm text-muted">No holdings yet.</p>
          )}
        </div>

        {/* News panel */}
        <div class="card">
          <div class="card-header">
            <span class="card-title">News Feed</span>
          </div>
          {news.value.length > 0 ? (
            news.value.map((n, i) => (
              <div key={i} style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <a href={n.link} target="_blank" rel="noopener" class="text-sm" style={{ color: 'var(--text-primary)', textDecoration: 'none' }}>
                  {n.title}
                </a>
                <div class="text-xs text-muted">{n.publisher} - {n.date}</div>
              </div>
            ))
          ) : (
            <p class="text-sm text-muted">News loads when market data APIs are connected.</p>
          )}
        </div>

        {/* Recent trades panel */}
        <div class="card">
          <div class="card-header">
            <span class="card-title">Recent Trades</span>
          </div>
          {j.trades.length > 0 ? (
            j.trades.slice(-5).reverse().map((t) => (
              <div key={t.id} class="flex items-center justify-between" style={{ padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <span class="text-sm" style={{ fontWeight: 600 }}>{t.symbol}</span>
                  <span class="text-xs text-muted" style={{ marginLeft: '6px' }}>{t.type}</span>
                </div>
                <div class="flex items-center gap-sm">
                  <span class={`text-xs ${t.pnl != null ? (t.pnl >= 0 ? 'gain' : 'loss') : 'text-muted'}`}>
                    {t.pnl != null ? `${t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(1)}%` : 'Open'}
                  </span>
                  <span class={`badge ${t.status === 'open' ? 'badge-yellow' : t.pnl >= 0 ? 'badge-green' : 'badge-red'}`} style={{ fontSize: '9px' }}>{t.status}</span>
                </div>
              </div>
            ))
          ) : (
            <p class="text-sm text-muted">No trades logged yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
