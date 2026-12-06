import { clone } from "@/utils/format.js";
import { db } from "@/services/storage.js";
import { result } from "@/features/pricing/priceSnapshot.js";
import { openModal } from "@/components/Modal/dialogStore.js";
import { SkuEditorDialog } from "./components/SkuEditorDialog/index.jsx";
import { blankSku } from "./createDraft.js";
export function openSku(parent, sku = null) {
  const initialDraft = sku
    ? {
        ...clone(sku),
        actual: sku.anchor.cost,
        silver: sku.anchor.silver,
        exception: sku.exceptionEpoch === db.settings.epoch,
      }
    : blankSku();
  openModal(
    null,
    <SkuEditorDialog
      initialDraft={initialDraft}
      parent={parent}
      skuId={sku?.id}
      oldPrice={sku ? result(sku).final : null}
    />,
    null,
    false,
    { custom: true },
  );
}
