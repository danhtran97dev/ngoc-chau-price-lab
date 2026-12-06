export function Metric({ label: t, value: v, description: d = "" }) {
  return (
    <div className="metric">
      <span>{t}</span>
      <strong>{v}</strong>
      <small>{d}</small>
    </div>
  );
}
