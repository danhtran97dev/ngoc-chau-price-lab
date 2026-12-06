export function Tag({ label: t, variant: c = "" }) {
  return <span className={"tag " + c}>{String(t ?? "")}</span>;
}
