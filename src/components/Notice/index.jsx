export function Notice({ children: t, variant: c = "" }) {
  return <div className={"notice " + c}>{t}</div>;
}
