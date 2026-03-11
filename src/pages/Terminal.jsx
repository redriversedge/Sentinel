export function Terminal() {
  return (
    <div>
      <h1 class="page-title">Terminal View</h1>
      <p class="page-subtitle">Bloomberg-style multi-panel display (desktop optimized)</p>

      <div class="card">
        <p class="text-sm text-muted">
          The Terminal view will provide a Bloomberg-style multi-panel layout with:
        </p>
        <ul style={{ listStyle: 'none', padding: 0, marginTop: '12px' }}>
          {[
            'Market indices ticker tape',
            'Large chart with technical indicators',
            'Watchlist with live quotes',
            'News feed sidebar',
            'Trade journal / recent activity'
          ].map((item) => (
            <li key={item} class="text-sm" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
              {item}
            </li>
          ))}
        </ul>
        <p class="text-xs text-muted mt-md">Full implementation coming in Phase 6.</p>
      </div>
    </div>
  );
}
