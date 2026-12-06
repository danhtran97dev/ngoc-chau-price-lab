export function PageHeading({ title: t, description: d, actions: a = "" }) {
  return (
    <div className="heading">
      <div>
        <h1>{t}</h1>
        <p>{d}</p>
      </div>
      <div className="page-actions">{a}</div>
    </div>
  );
}
