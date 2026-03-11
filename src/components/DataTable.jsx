export function DataTable({ columns, rows, onRowClick }) {
  if (!rows || rows.length === 0) {
    return (
      <div class="empty-state" style={{ minHeight: '100px' }}>
        <p>No data available</p>
      </div>
    );
  }

  return (
    <div class="table-scroll">
      <table class="data-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={{ textAlign: col.align || 'left' }}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={row.id || i}
              onClick={() => onRowClick?.(row)}
              style={{ cursor: onRowClick ? 'pointer' : 'default' }}
            >
              {columns.map((col) => (
                <td key={col.key} style={{ textAlign: col.align || 'left' }} class={col.colorize ? (row[col.key] >= 0 ? 'gain' : 'loss') : ''}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
