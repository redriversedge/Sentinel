import { signal } from '@preact/signals';
import { journal, updateState } from '../state/store';

const showForm = signal(false);
const formData = signal({ symbol: '', type: 'swing', side: 'long', entryPrice: '', shares: '', notes: '' });
const closingId = signal(null);
const closePrice = signal('');

function computeStats(trades) {
  const closed = trades.filter((t) => t.status === 'closed' && t.pnl != null);
  if (closed.length === 0) return { totalTrades: trades.length, winRate: 0, avgGain: 0, avgLoss: 0 };
  const wins = closed.filter((t) => t.pnl > 0);
  const losses = closed.filter((t) => t.pnl <= 0);
  return {
    totalTrades: trades.length,
    winRate: closed.length > 0 ? Math.round((wins.length / closed.length) * 100) : 0,
    avgGain: wins.length > 0 ? parseFloat((wins.reduce((s, t) => s + t.pnl, 0) / wins.length).toFixed(2)) : 0,
    avgLoss: losses.length > 0 ? parseFloat(Math.abs(losses.reduce((s, t) => s + t.pnl, 0) / losses.length).toFixed(2)) : 0
  };
}

function addTrade() {
  const d = formData.value;
  if (!d.symbol || !d.entryPrice || !d.shares) return;

  const j = journal.value;
  const newTrade = {
    id: Date.now().toString(),
    symbol: d.symbol.toUpperCase().trim(),
    type: d.type,
    side: d.side,
    entryPrice: parseFloat(d.entryPrice),
    entryDate: new Date().toISOString().slice(0, 10),
    shares: parseFloat(d.shares),
    exitPrice: null,
    exitDate: null,
    status: 'open',
    pnl: null,
    notes: d.notes
  };

  const trades = [...j.trades, newTrade];
  updateState({ journal: { trades, stats: computeStats(trades) } });
  formData.value = { symbol: '', type: 'swing', side: 'long', entryPrice: '', shares: '', notes: '' };
  showForm.value = false;
}

function closeTrade(id) {
  const price = parseFloat(closePrice.value);
  if (!price) return;

  const j = journal.value;
  const trades = j.trades.map((t) => {
    if (t.id !== id) return t;
    const multiplier = t.side === 'short' ? -1 : 1;
    const pnlPct = ((price - t.entryPrice) / t.entryPrice) * 100 * multiplier;
    return { ...t, exitPrice: price, exitDate: new Date().toISOString().slice(0, 10), status: 'closed', pnl: parseFloat(pnlPct.toFixed(2)) };
  });

  updateState({ journal: { trades, stats: computeStats(trades) } });
  closingId.value = null;
  closePrice.value = '';
}

function deleteTrade(id) {
  const j = journal.value;
  const trades = j.trades.filter((t) => t.id !== id);
  updateState({ journal: { trades, stats: computeStats(trades) } });
}

export function TradeJournal() {
  const j = journal.value;

  return (
    <div>
      <h1 class="page-title">Trade Journal</h1>
      <p class="page-subtitle">Log swing trades and micro-swing trades</p>

      <div class="flex gap-sm mb-lg" style={{ flexWrap: 'wrap' }}>
        {[
          { label: 'Total Trades', value: j.stats.totalTrades, cls: '' },
          { label: 'Win Rate', value: `${j.stats.winRate}%`, cls: j.stats.winRate >= 50 ? 'gain' : j.stats.winRate > 0 ? 'loss' : '' },
          { label: 'Avg Gain', value: `+${j.stats.avgGain}%`, cls: 'gain' },
          { label: 'Avg Loss', value: `-${j.stats.avgLoss}%`, cls: 'loss' }
        ].map((s) => (
          <div key={s.label} class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
            <div class="text-xs text-muted">{s.label}</div>
            <div class={`value-medium ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Trades</span>
          <button class="btn btn-primary btn-sm" onClick={() => { showForm.value = !showForm.value; }}>
            {showForm.value ? 'Cancel' : '+ Log Trade'}
          </button>
        </div>

        {/* Add Trade Form */}
        {showForm.value && (
          <div style={{ padding: '12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius)', marginBottom: '12px' }}>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '1 1 80px' }} type="text" placeholder="Symbol" value={formData.value.symbol}
                onInput={(e) => { formData.value = { ...formData.value, symbol: e.target.value }; }} />
              <select class="input" style={{ flex: '1 1 100px' }} value={formData.value.type}
                onChange={(e) => { formData.value = { ...formData.value, type: e.target.value }; }}>
                <option value="swing">Swing</option>
                <option value="micro-swing">Micro-Swing</option>
                <option value="day">Day Trade</option>
              </select>
              <select class="input" style={{ flex: '1 1 80px' }} value={formData.value.side}
                onChange={(e) => { formData.value = { ...formData.value, side: e.target.value }; }}>
                <option value="long">Long</option>
                <option value="short">Short</option>
              </select>
            </div>
            <div class="flex gap-sm mb-sm" style={{ flexWrap: 'wrap' }}>
              <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Entry Price" step="0.01" value={formData.value.entryPrice}
                onInput={(e) => { formData.value = { ...formData.value, entryPrice: e.target.value }; }} />
              <input class="input" style={{ flex: '1 1 80px' }} type="number" placeholder="Shares" value={formData.value.shares}
                onInput={(e) => { formData.value = { ...formData.value, shares: e.target.value }; }} />
            </div>
            <div class="flex gap-sm items-center">
              <input class="input" style={{ flex: '1' }} type="text" placeholder="Notes (optional)" value={formData.value.notes}
                onInput={(e) => { formData.value = { ...formData.value, notes: e.target.value }; }} />
              <button class="btn btn-primary btn-sm" onClick={addTrade}>Log</button>
            </div>
          </div>
        )}

        {j.trades.length === 0 ? (
          <div class="empty-state">
            <p>No trades logged yet. Start tracking your swing trades and micro-swings.</p>
          </div>
        ) : (
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Symbol</th>
                  <th>Type</th>
                  <th>Side</th>
                  <th>Entry</th>
                  <th>Exit</th>
                  <th>P/L</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {j.trades.map((t) => (
                  <tr key={t.id}>
                    <td style={{ fontWeight: 600 }}>{t.symbol}</td>
                    <td><span class="badge badge-blue">{t.type}</span></td>
                    <td>{t.side}</td>
                    <td>${t.entryPrice?.toFixed(2)}</td>
                    <td>{t.exitPrice ? `$${t.exitPrice.toFixed(2)}` : '--'}</td>
                    <td class={t.pnl != null ? (t.pnl >= 0 ? 'gain' : 'loss') : ''}>
                      {t.pnl != null ? `${t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}%` : '--'}
                    </td>
                    <td><span class={`badge ${t.status === 'open' ? 'badge-yellow' : t.pnl >= 0 ? 'badge-green' : 'badge-red'}`}>{t.status}</span></td>
                    <td>
                      <div class="flex gap-xs">
                        {t.status === 'open' && (
                          closingId.value === t.id ? (
                            <div class="flex gap-xs items-center">
                              <input class="input" style={{ width: '80px', padding: '4px 6px', minHeight: 'auto' }} type="number" placeholder="Exit $" step="0.01"
                                value={closePrice.value} onInput={(e) => { closePrice.value = e.target.value; }} />
                              <button class="btn btn-primary btn-sm" style={{ padding: '2px 6px', minHeight: 'auto' }} onClick={() => closeTrade(t.id)}>Close</button>
                              <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto' }} onClick={() => { closingId.value = null; }}>X</button>
                            </div>
                          ) : (
                            <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto' }} onClick={() => { closingId.value = t.id; closePrice.value = ''; }}>
                              Close
                            </button>
                          )
                        )}
                        <button class="btn btn-ghost btn-sm" style={{ padding: '2px 6px', minHeight: 'auto', color: 'var(--accent-red)' }} onClick={() => deleteTrade(t.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
