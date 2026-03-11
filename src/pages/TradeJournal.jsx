import { journal } from '../state/store';

export function TradeJournal() {
  const j = journal.value;

  return (
    <div>
      <h1 class="page-title">Trade Journal</h1>
      <p class="page-subtitle">Log swing trades and micro-swing trades</p>

      <div class="flex gap-sm mb-lg" style={{ flexWrap: 'wrap' }}>
        <div class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
          <div class="text-xs text-muted">Total Trades</div>
          <div class="value-medium">{j.stats.totalTrades}</div>
        </div>
        <div class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
          <div class="text-xs text-muted">Win Rate</div>
          <div class="value-medium">{j.stats.winRate}%</div>
        </div>
        <div class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
          <div class="text-xs text-muted">Avg Gain</div>
          <div class="value-medium gain">+{j.stats.avgGain}%</div>
        </div>
        <div class="card" style={{ flex: '1 1 120px', marginBottom: 0 }}>
          <div class="text-xs text-muted">Avg Loss</div>
          <div class="value-medium loss">-{j.stats.avgLoss}%</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Trades</span>
          <button class="btn btn-primary btn-sm">+ Log Trade</button>
        </div>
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
                  <th>Entry</th>
                  <th>Exit</th>
                  <th>P/L</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {j.trades.map((t) => (
                  <tr key={t.id}>
                    <td>{t.symbol}</td>
                    <td><span class="badge badge-blue">{t.type}</span></td>
                    <td>${t.entryPrice?.toFixed(2)}</td>
                    <td>{t.exitPrice ? `$${t.exitPrice.toFixed(2)}` : '--'}</td>
                    <td class={t.pnl >= 0 ? 'gain' : 'loss'}>{t.pnl ? `${t.pnl >= 0 ? '+' : ''}${t.pnl.toFixed(2)}%` : '--'}</td>
                    <td><span class={`badge ${t.status === 'open' ? 'badge-yellow' : 'badge-green'}`}>{t.status}</span></td>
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
