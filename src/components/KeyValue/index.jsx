export function KeyValue({ label: t, value: v }) {
  return (
    <div>
      <span>{t}</span>
      <strong>{v}</strong>
    </div>
  );
}
