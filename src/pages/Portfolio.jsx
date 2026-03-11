import { signal } from '@preact/signals';
import { portfolio, cache, setTab, updateState } from '../state/store';
import { activeMode } from './Advisor';
import { PieChart } from '../components/PieChart';

const showAddForm = signal(false);
const formData = signal({ symbol: '', shares: '', avgCost: '', sector: '' });
const editingId = signal(null);

function addHolding() {
  const d = formData.value;
  if (!d.symbol || !d.shares || !d.avgCost) return;

  const p = portfolio.value;
  const newHolding = {
    id: editingId.value || Date.now().toString(),
    symbol: d.symbol.toUpperCase().trim(),
    shares: parseFloat(d.shares),
    avgCost: parseFloat(d.avgCost),
    sector: d.sector || 'Other',
    dateAdded: new Date().toISOString().slice(0, 10)
  };

  let holdings;
  if (editingId.value) {
    holdings = p.holdings.map((h) => h.id === editingId.value ? newHolding : h);
  } else {
    holdings = [...p.holdings, newHolding];
  }

  updateState({ portfolio: { ...p, holdings } });
  formData.value = { symbol: '', shares: '', avgCost: '', sector: '' };
  showAddForm.value = false;
  editingId.value = null;
}

function removeHolding(id) {
  const p = portfolio.value;
  updateState({ portfolio: { ...p, holdings: p.holdings.filter((h) => h.id !== id) } });
}

function editHolding(h) {
  formData.value = { symbol: h.symbol, shares: h.shares.toString(), avgCost: h.avgCost.toString(), sector: h.sector || '' };
  editingId.value = h.id;
  showAddForm.value = true;
}

export function Portfolio() {
  const p = portfolio.value;
  const quotes = cache.value.quotes;
  const totalValue = p.holdings.reduce((sum, h) => {
    const q = quotes[h.symbol];
    return sum + (q ? q.price * h.shares : h.avgCost * h.shares);
  }, 0) + p.cashBalance;

  const totalInvested = p.holdings.reduce((sum, h) => sum + h.avgCost * h.shares, 0);
  const totalPL = totalValue - totalInvested - p.cashBalance;

  // Allocation data for pie chart
  const allocData = p.holdings.map((h) => {
    const q = quotes[h.symbol];
    return q ? q.price * h.shares : h.avgCost * h.shares;
  });
  const allocLabels = p.holdings.map((h) => h.symbol);

  return (
    <div>
      <h1 class="page-title">Portfolio</h1>
      <p class="page-subtitle">Track your holdings and allocation</p>

      {/* Total Value */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Total Value</span>
          <button class="mode-btn" style={{ marginBottom: 0 }} onClick={() => { activeMode.value = 'bridgewater-risk'; setTab(3); }}>
            Analyze
          </button>
        </div>
        <div class="value-large">${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
        {totalInvested > 0 && (
          <div class={`text-sm mt-xs ${totalPL >= 0 ? 'gain' : 'loss'}`}>
            {totalPL >= 0 ? '+' : ''}${totalPL.toFixed(2)} ({((totalPL / totalInvested) * 100).toFixed(1)}%)
          </div>
        )}
      </div>

      {/* Portfolio Analysis Modes */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Portfolio Analysis</span>
        </div>
        <div class="mode-grid">
          {[
            { label: 'Risk Analysis', id: 'bridgewater-risk' },
            { label: 'Portfolio Construction', id: 'blackrock-portfolio' },
            { label: 'Dividend Strategy', id: 'harvard-dividend' }
          ].map((mode) => (
            <button key={mode.id} class="mode-btn" onClick={() => { activeMode.value = mode.id; setTab(3); }}>
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Holdings */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Holdings ({p.holdings.length})</span>
          <button class="btn btn-primary btn-sm" onClick={() => {
            formData.value = { symbol: '', shares: '', avgCost: '', sector: '' };
            editingId.value = null;
            showAddForm.value = !showAddForm.value;
          }}>
            {showAddForm.value ? 'Cancel' : '+ Add'}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showAddForm.value && (
          <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', marginBottom: '12px' }}>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '1 1 80px' }} type="text" placeholder="Symbol" value={formData.value.symbol}
                onInput={(e) => { formData.value = { ...formData.value, symbol: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Shares" value={formData.value.shares}
                onInput={(e) => { formData.value = { ...formData.value, shares: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Avg Cost" step="0.01" value={formData.value.avgCost}
                onInput={(e) => { formData.value = { ...formData.value, avgCost: e.target.value }; }} />
            </div>
            <div class="flex gap-sm items-center">
              <select class="input" style={{ flex: '1' }} value={formData.value.sector}
                onChange={(e) => { formData.value = { ...formData.value, sector: e.target.value }; }}>
                <option value="">Sector</option>
                {['Technology', 'Healthcare', 'Financials', 'Consumer', 'Energy', 'Industrials', 'Real Estate', 'Utilities', 'Materials', 'ETF/Index', 'Other'].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <button class="btn btn-primary btn-sm" onClick={addHolding}>
                {editingId.value ? 'Update' : 'Add'}
              </button>
            </div>
          </div>
        )}

        {p.holdings.length === 0 ? (
          <div class="empty-state">
            <p>No holdings yet. Add your first position to start tracking.</p>
          </div>
        ) : (
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Shares</th>
                  <th>Avg Cost</th>
                  <th>Value</th>
                  <th>P/L</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {p.holdings.map((h) => {
                  const quote = quotes[h.symbol];
                  const currentPrice = quote ? quote.price : h.avgCost;
                  const value = currentPrice * h.shares;
                  const pl = (currentPrice - h.avgCost) * h.shares;
                  const plPct = h.avgCost > 0 ? ((currentPrice - h.avgCost) / h.avgCost) * 100 : 0;
                  return (
                    <tr key={h.id}>
                      <td style={{ fontWeight: 600 }}>{h.symbol}</td>
                      <td>{h.shares}</td>
                      <td>${h.avgCost.toFixed(2)}</td>
                      <td>${value.toFixed(2)}</td>
                      <td class={pl >= 0 ? 'gain' : 'loss'}>
                        {pl >= 0 ? '+' : ''}{pl.toFixed(2)} ({plPct.toFixed(1)}%)
                      </td>
                      <td>
                        <div class="flex gap-xs">
                          <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto' }} onClick={() => editHolding(h)}>Edit</button>
                          <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }} onClick={() => removeHolding(h.id)}>X</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Allocation Chart */}
      {p.holdings.length > 0 && (
        <div class="card">
          <div class="card-header">
            <span class="card-title">Asset Allocation</span>
          </div>
          <PieChart data={allocData} labels={allocLabels} height={250} />
        </div>
      )}
    </div>
  );
}
