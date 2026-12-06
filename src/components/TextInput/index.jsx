export function TextInput({ name, initialValue: v = "", options: extra = {} }) {
  return (
    <input
      name={name}
      defaultValue={extra.value === undefined ? String(v ?? "") : undefined}
      {...extra}
    />
  );
}
