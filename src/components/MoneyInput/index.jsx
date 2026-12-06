import { TextInput } from "@/components/TextInput";
import { money, num } from "@/utils/format.js";
export function MoneyInput({
  name,
  initialValue: v = "",
  options: extra = {},
}) {
  return (
    <TextInput
      name={name}
      initialValue={Number.isFinite(v) ? money(v) : v}
      options={{
        "data-money": "",
        inputMode: "numeric",
        onBlur: (event) => {
          const field = event.currentTarget;
          if (field.value.trim() && Number.isFinite(num(field.value)))
            field.value = money(num(field.value));
        },
        ...extra,
      }}
    />
  );
}
