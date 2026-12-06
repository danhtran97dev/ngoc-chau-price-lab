export function ActionButton({
  label: t,
  action: a,
  className: cls = "",
  options: extra = {},
}) {
  return (
    <button type="button" data-action={a} className={cls} {...extra}>
      {t}
    </button>
  );
}
