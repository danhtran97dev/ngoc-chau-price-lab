export function AppLink({ to: r, label: t, className: cls = "pill-link" }) {
  return (
    <a className={cls} href={"#" + String(r ?? "")}>
      {String(t ?? "")}
    </a>
  );
}
