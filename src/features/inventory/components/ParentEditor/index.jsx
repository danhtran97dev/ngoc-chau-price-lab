import { useRef, useState } from "react";
import { ParentFields } from "../ParentFields/index.jsx";
import { P } from "@/services/catalog.js";
import { catNames } from "@/data/defaultSettings.js";
import { assert, clone } from "@/utils/format.js";
import { mockApi } from "@/services/mockApi.js";
import { requestRefresh } from "@/app/navigation.js";
import { closeModal, toast } from "@/components/Modal/dialogStore.js";

export function ParentEditor({ product }) {
  const [draft, setDraft] = useState(() => clone(product));
  const saving = useRef(false);

  async function save(event) {
    event.preventDefault();
    event.stopPropagation();
    if (saving.current) return;
    saving.current = true;
    try {
      await mockApi.transaction((db) => {
        assert(
          draft.name.trim() &&
            catNames[draft.cat] &&
            db.settings.groups[draft.cat].rows.some(
              (row) => row.code === draft.group,
            ),
          "Thông tin sản phẩm không hợp lệ.",
        );
        Object.assign(P(draft.id, db), draft);
      });
      closeModal();
      requestRefresh();
      toast("Đã lưu sản phẩm cha.");
    } catch (error) {
      toast(error.message, true);
    } finally {
      saving.current = false;
    }
  }

  return (
    <form id="parentModalForm" onSubmit={save}>
      <ParentFields p={draft} onDraft={setDraft} />
      <small>Đổi danh mục/nhóm chỉ để giả lập; không tự đổi mã SKU.</small>
    </form>
  );
}
