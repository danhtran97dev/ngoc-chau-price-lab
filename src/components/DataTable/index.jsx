export function DataTable({ headings: heads, rows }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {heads.map((t, itemIndex) => (
              <th key={itemIndex}>{t}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((r, itemIndex) => (
              <tr key={itemIndex}>
                {r.map((c, itemIndex) => (
                  <td key={itemIndex}>{c}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={heads.length} className="empty-row">
                Không có dữ liệu phù hợp.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
