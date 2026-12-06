import { num, uid } from "@/utils/format.js";
import { db } from "@/services/storage.js";
export function blankSku() {
  return {
    key: uid(),
    autoCode: true,
    code: "",
    supplier: "NCC01",
    sizeType: "Ni",
    size: "",
    weight: "",
    actual: "",
    silver: db.settings.current,
    stock: 1,
    xi: 0,
    labor: 0,
    manual: false,
    manualPrice: "",
    exception: false,
    images: [],
    expanded: true,
  };
}

export function skuDraftForSave(draft) {
  return {
    ...draft,
    weight: String(draft.weight ?? ""),
    manualPrice: num(draft.manualPrice),
  };
}
