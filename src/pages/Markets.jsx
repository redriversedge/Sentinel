import { signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import { cache, setTab } from '../state/store';
import { searchSymbol, fetchQuote, fetchHistorical, fetchFundamentals, fetchSectors } from '../api/market';
import { StockCard } from '../components/StockCard';
import { ChartContainer } from '../components/ChartContainer';
import { BarChart } from '../components/BarChart';
import { activeMode } from './Advisor';

const searchQuery = signal('');
const searchResults = signal([]);
const searching = signal(false);
const selectedStock = signal(null);
const stockData = signal(null);
const chartData = signal(null);
const chartRange = signal('1y');
const loadingStock = signal(false);
const sectors = signal([]);

let searchTimer = null;

async function doSearch(q) {
  if (!q || q.length < 1) { searchResults.value = []; return; }
  searching.value = true;
  try {
    const results = await searchSymbol(q);
    searchResults.value = results.filter((r) => r.type === 'EQUITY' || r.type === 'ETF').slice(0, 8);
  } catch (e) {
    searchResults.value = [];
  } finally {
    searching.value = false;
  }
}

async function selectStock(symbol) {
  selectedStock.value = symbol;
  loadingStock.value = true;
  try {
    const [quote, historical, fundamentals] = await Promise.allSettled([
      fetchQuote(symbol),
      fetchHistorical(symbol, chartRange.value),
      fetchFundamentals(symbol)
    ]);
    stockData.value = {
      quote: quote.status === 'fulfilled' ? quote.value : null,
      fundamentals: fundamentals.status === 'fulfilled' ? fundamentals.value : null
    };
    chartData.value = historical.status === 'fulfilled' ? historical.value?.data : null;
  } catch (e) {
    console.error('Error loading stock:', e);
  } finally {
    loadingStock.value = false;
  }
}

async function changeRange(range) {
  chartRange.value = range;
  if (selectedStock.value) {
    try {
      const historical = await fetchHistorical(selectedStock.value, range);
      chartData.value = historical?.data || null;
    } catch (e) {}
  }
}

export function Markets() {
  useEffect(() => {
    fetchSectors().then((data) => { sectors.value = data; }).catch(() => {});
  }, []);

  // Stock detail view
  if (selectedStock.value) {
    const sd = stockData.value;
    const q = sd?.quote;
    const f = sd?.fundamentals;

    return (
      <div>
        <button class="btn btn-ghost btn-sm mb-md" onClick={() => { selectedStock.value = null; stockData.value = null; chartData.value = null; }}>
          Back to Markets
        </button>

        {loadingStock.value ? (
          <div class="flex items-center gap-sm"><div class="spinner" /> <span class="text-sm text-muted">Loading...</span></div>
        ) : (
          <>
            <div class="flex items-center justify-between mb-md">
              <div>
                <h1 class="page-title">{selectedStock.value}</h1>
                {q && <p class="page-subtitle" style={{ marginBottom: 0 }}>{q.exchange} - {q.currency}</p>}
              </div>
              {q && (
                <div class="text-right">
                  <div class="value-large">${q.price?.toFixed(2)}</div>
                  <div class={q.change >= 0 ? 'gain' : 'loss'}>
                    {q.change >= 0 ? '+' : ''}{q.change?.toFixed(2)} ({q.pctChange?.toFixed(2)}%)
                  </div>
                </div>
              )}
            </div>

            {/* Chart */}
            <div class="card">
              <div class="card-header">
                <span class="card-title">Price Chart</span>
                <div class="flex gap-xs">
                  {['1d', '5d', '1mo', '3mo', '6mo', '1y', '2y', '5y'].map((r) => (
                    <button
                      key={r}
                      class={`btn btn-sm ${chartRange.value === r ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ padding: '4px 8px', minHeight: '28px' }}
                      onClick={() => changeRange(r)}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              {chartData.value && chartData.value.length > 0 ? (
                <ChartContainer data={chartData.value} type="candlestick" height={350} />
              ) : (
                <div class="empty-state" style={{ minHeight: '200px' }}><p>No chart data available</p></div>
              )}
            </div>

            {/* Analysis modes */}
            <div class="card">
              <div class="card-header">
                <span class="card-title">Run Analysis</span>
              </div>
              <div class="mode-grid">
                {[
                  { label: 'DCF Valuation', id: 'morgan-dcf' },
                  { label: 'Earnings Preview', id: 'jpmorgan-earnings' },
                  { label: 'Technical Analysis', id: 'citadel-technical' },
                  { label: 'Competitive Analysis', id: 'bain-competitive' },
                  { label: 'Pattern Finder', id: 'rentech-patterns' }
                ].map((mode) => (
                  <button key={mode.id} class="mode-btn" onClick={() => { activeMode.value = mode.id; setTab(3); }}>
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Fundamentals */}
            {f && (
              <div class="card">
                <div class="card-header">
                  <span class="card-title">Fundamentals (Dunlap Criteria)</span>
                </div>
                <div class="flex gap-md" style={{ flexWrap: 'wrap' }}>
                  {[
                    { label: 'P/E Ratio', value: f.pe?.toFixed(1) },
                    { label: 'PEG Ratio', value: f.pegRatio?.toFixed(2) },
                    { label: 'Profit Margin', value: f.profitMargin != null ? `${(f.profitMargin * 100).toFixed(1)}%` : null },
                    { label: 'Operating Margin', value: f.operatingMargin != null ? `${(f.operatingMargin * 100).toFixed(1)}%` : null },
                    { label: 'ROA', value: f.returnOnAssets != null ? `${(f.returnOnAssets * 100).toFixed(1)}%` : null },
                    { label: 'ROE', value: f.returnOnEquity != null ? `${(f.returnOnEquity * 100).toFixed(1)}%` : null },
                    { label: 'Revenue Growth', value: f.revenueGrowth != null ? `${(f.revenueGrowth * 100).toFixed(1)}%` : null },
                    { label: 'Debt/Equity', value: f.debtToEquity?.toFixed(1) },
                    { label: 'Dividend Yield', value: f.dividendYield != null ? `${(f.dividendYield * 100).toFixed(2)}%` : null },
                    { label: 'Beta', value: f.beta?.toFixed(2) },
                    { label: 'Analyst Target', value: f.targetMeanPrice ? `$${f.targetMeanPrice.toFixed(2)}` : null },
                    { label: 'Recommendation', value: f.recommendation }
                  ].map((item) => (
                    <div key={item.label} style={{ flex: '1 1 120px' }}>
                      <div class="text-xs text-muted">{item.label}</div>
                      <div class="value-small">{item.value || '--'}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Entry Points placeholder */}
            <div class="card">
              <div class="card-header">
                <span class="card-title">Entry Points (Dunlap Method)</span>
              </div>
              <div class="flex gap-md" style={{ flexWrap: 'wrap' }}>
                {[
                  { label: 'Quick Entry', desc: 'Current support + EMA alignment' },
                  { label: 'Swing Trade', desc: 'Fibonacci 38.2% retracement' },
                  { label: 'Load the Boat', desc: 'Fibonacci 61.8% or major support' }
                ].map((ep) => (
                  <div key={ep.label} style={{ flex: '1 1 100px' }}>
                    <div class="text-xs text-muted">{ep.label}</div>
                    <div class="value-small neutral">Phase 3</div>
                    <div class="text-xs text-muted">{ep.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // Main markets view
  return (
    <div>
      <h1 class="page-title">Markets</h1>
      <p class="page-subtitle">Search, analyze, and track stocks</p>

      {/* Search */}
      <div class="mb-lg" style={{ position: 'relative' }}>
        <input
          class="input"
          type="text"
          placeholder="Search by ticker or company name..."
          value={searchQuery.value}
          onInput={(e) => {
            searchQuery.value = e.target.value;
            if (searchTimer) clearTimeout(searchTimer);
            searchTimer = setTimeout(() => doSearch(e.target.value), 300);
          }}
        />
        {searching.value && <div class="spinner" style={{ position: 'absolute', right: '12px', top: '12px' }} />}
        {searchResults.value.length > 0 && (
          <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50, background: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', marginTop: '4px', maxHeight: '300px', overflowY: 'auto' }}>
            {searchResults.value.map((r) => (
              <div
                key={r.symbol}
                style={{ padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                onClick={() => { selectStock(r.symbol); searchResults.value = []; searchQuery.value = ''; }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'var(--bg-card-hover)'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ fontWeight: 600 }}>{r.symbol}</span>
                <span class="text-sm text-muted" style={{ marginLeft: '8px' }}>{r.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sector Performance */}
      {sectors.value.length > 0 && (
        <div class="card">
          <div class="card-header">
            <span class="card-title">Sector Performance</span>
          </div>
          <BarChart
            data={sectors.value.map((s) => s.pctChange || 0)}
            labels={sectors.value.map((s) => s.name)}
            height={200}
          />
          <div class="mt-md">
            {sectors.value.map((s) => (
              <div key={s.etf} class="flex items-center justify-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <span class="text-sm">{s.name}</span>
                  <span class="text-xs text-muted" style={{ marginLeft: '6px' }}>{s.etf}</span>
                </div>
                <span class={`text-sm mono ${s.pctChange >= 0 ? 'gain' : 'loss'}`}>
                  {s.pctChange != null ? `${s.pctChange >= 0 ? '+' : ''}${s.pctChange.toFixed(2)}%` : '--'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
