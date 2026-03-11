import { watchlists } from '../state/store';

export function Watchlists() {
  const lists = watchlists.value;

  return (
    <div>
      <h1 class="page-title">Watchlists</h1>
      <p class="page-subtitle">Track stocks with Dunlap's 3 entry points</p>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Your Watchlists</span>
          <button class="btn btn-primary btn-sm">+ New List</button>
        </div>
        {lists.length === 0 ? (
          <div class="empty-state">
            <p>Create a watchlist and add stocks with quick entry, swing trade, and "load the boat" price targets.</p>
          </div>
        ) : (
          lists.map((list) => (
            <div key={list.id} class="card" style={{ background: 'var(--bg-surface)' }}>
              <div class="card-title mb-sm">{list.name}</div>
              {list.symbols.length === 0 ? (
                <p class="text-sm text-muted">No stocks in this list yet.</p>
              ) : (
                <div class="table-scroll">
                  <table class="data-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Quick Entry</th>
                        <th>Swing</th>
                        <th>Load the Boat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.symbols.map((s) => (
                        <tr key={s.symbol}>
                          <td>{s.symbol}</td>
                          <td>${s.quickEntry?.toFixed(2) || '--'}</td>
                          <td>${s.swingEntry?.toFixed(2) || '--'}</td>
                          <td>${s.loadTheBoat?.toFixed(2) || '--'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
