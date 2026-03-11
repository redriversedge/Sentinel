import { signal } from '@preact/signals';

const searchQuery = signal('');

export function Markets() {
  return (
    <div>
      <h1 class="page-title">Markets</h1>
      <p class="page-subtitle">Search, analyze, and track stocks</p>

      <div class="mb-lg">
        <input
          class="input"
          type="text"
          placeholder="Search by ticker or company name..."
          value={searchQuery.value}
          onInput={(e) => { searchQuery.value = e.target.value; }}
        />
      </div>

      {/* Market Indices */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Major Indices</span>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Index</th>
                <th>Price</th>
                <th>Change</th>
                <th>% Change</th>
              </tr>
            </thead>
            <tbody>
              {[
                { sym: 'SPY', name: 'S&P 500' },
                { sym: 'QQQ', name: 'NASDAQ 100' },
                { sym: 'DIA', name: 'Dow Jones' },
                { sym: 'IWM', name: 'Russell 2000' }
              ].map((idx) => (
                <tr key={idx.sym}>
                  <td>
                    <div>{idx.sym}</div>
                    <div class="text-xs text-muted">{idx.name}</div>
                  </td>
                  <td class="neutral">--</td>
                  <td class="neutral">--</td>
                  <td class="neutral">--</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sector Performance */}
      <div class="card">
        <div class="card-header">
          <span class="card-title">Sector Performance</span>
        </div>
        <p class="text-sm text-muted">Live sector data coming in Phase 2.</p>
      </div>
    </div>
  );
}
