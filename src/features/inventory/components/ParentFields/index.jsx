const categoriesSub = {
  N: ["Nhẫn nữ", "Nhẫn nam", "Nhẫn bé"],
  B: [
    "Bông bấm",
    "Bông bật",
    "Bông gài",
    "Bông khoen",
    "Bông kẹp",
    "Bông vặn",
    "Bông đẩy",
  ],
};
import { TextInput } from "@/components/TextInput";
import { FormField } from "@/components/FormField";
import { SelectInput } from "@/components/SelectInput";
import { Notice } from "@/components/Notice";
import { lower } from "@/utils/format.js";
import { catNames, materials, patterns } from "@/data/defaultSettings.js";
import { db } from "@/services/storage.js";
export function ParentFields({ p, onDraft, warnDuplicate = false }) {
  const categories = categoriesSub[p.cat];
  function edit(event) {
    const { name, value } = event.target;
    onDraft(
      name === "cat"
        ? {
            ...p,
            cat: value,
            sub: "",
            group: db.settings.groups[value].rows[0].code,
          }
        : {
            ...p,
            [name]: value,
          },
    );
  }
  return (
    <>
      <div className="grid2">
        <FormField
          label="Tên sản phẩm *"
          control={
            <TextInput
              name="name"
              initialValue={p.name}
              options={{
                required: true,
                value: p.name,
                onChange: edit,
                placeholder: "Nhẫn nữ ... XV N2",
              }}
            />
          }
          help="Gõ tên để đối chiếu sản phẩm đã có."
        />
        <FormField
          label="Danh mục *"
          control={
            <SelectInput
              name="cat"
              choices={Object.entries(catNames)}
              initialValue={p.cat}
              options={{
                value: p.cat,
                onChange: edit,
              }}
            />
          }
        />
        <FormField
          label="Danh mục con"
          control={
            <SelectInput
              name="sub"
              choices={[["", "Không chọn"], ...categories]}
              initialValue={p.sub}
              options={{
                value: p.sub,
                onChange: edit,
              }}
            />
          }
        />
        <FormField
          label="Chất liệu *"
          control={
            <SelectInput
              name="material"
              choices={materials}
              initialValue={p.material}
              options={{
                value: p.material,
                onChange: edit,
              }}
            />
          }
        />
        <FormField
          label="Mẫu *"
          control={
            <SelectInput
              name="pattern"
              choices={
                patterns.includes(p.pattern)
                  ? patterns
                  : [...patterns, p.pattern]
              }
              initialValue={p.pattern}
              options={{
                value: p.pattern,
                onChange: edit,
              }}
            />
          }
        />
        <FormField
          label="Nhóm giá cha (giả lập) *"
          control={
            <SelectInput
              name="group"
              choices={db.settings.groups[p.cat].rows.map((r) => r.code)}
              initialValue={p.group}
              options={{
                value: p.group,
                onChange: edit,
              }}
            />
          }
        />
        <FormField
          label="Loại sản phẩm"
          control={
            <TextInput
              name="kind"
              initialValue="Đồ món"
              options={{
                disabled: true,
              }}
            />
          }
        />
      </div>
      <div id="nameWarning">
        {warnDuplicate &&
          p.name.trim() &&
          db.products.some(
            (product) => lower(product.name) === lower(p.name.trim()),
          ) && (
            <Notice variant="warn">
              {"Tên trùng sản phẩm đã có. Kiểm tra trước khi tạo."}
            </Notice>
          )}
      </div>
    </>
  );
}
