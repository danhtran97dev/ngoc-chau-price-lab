export default function Modal({
  title,
  children,
  footer,
  narrow,
  headerActions,
  className = "",
}) {
  return (
    <div
      className={["modal-box", narrow && "narrow", className]
        .filter(Boolean)
        .join(" ")}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <header className="modal-header">
        <h2>{title}</h2>
        {headerActions}
      </header>
      <div className="modal-body">{children}</div>
      {footer && <footer className="modal-footer">{footer}</footer>}
    </div>
  );
}
