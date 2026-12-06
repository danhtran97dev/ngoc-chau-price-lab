export function Panel({ children: h, className: c = "" }) {
  return <section className={"panel " + c}>{h}</section>;
}
