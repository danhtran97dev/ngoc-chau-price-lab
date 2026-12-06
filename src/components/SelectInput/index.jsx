export function SelectInput({
  name,
  choices: opts,
  initialValue: v,
  options: extra = {},
}) {
  return (
    <select
      name={name}
      defaultValue={extra.value === undefined ? String(v ?? "") : undefined}
      {...extra}
    >
      {opts.map((x, itemIndex) => {
        let [a, b] = Array.isArray(x) ? x : [x, x];
        return (
          <option key={itemIndex} value={String(a ?? "")}>
            {String(b ?? "")}
          </option>
        );
      })}
    </select>
  );
}
