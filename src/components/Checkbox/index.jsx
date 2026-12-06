export function Checkbox({
  name,
  initialChecked: v,
  label: t,
  options: extra = {},
}) {
  return (
    <label className="check">
      <input
        type="checkbox"
        name={name}
        defaultChecked={extra.checked === undefined ? v : undefined}
        {...extra}
      />
      {t}
    </label>
  );
}
