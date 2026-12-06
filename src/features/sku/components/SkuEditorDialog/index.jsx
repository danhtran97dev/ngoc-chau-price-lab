import { skuDraftForSave } from "../../createDraft.js";
import Modal from "@/components/Modal";
import { ActionButton } from "@/components/ActionButton";
import { useRef, useState } from "react";
import { SkuForm } from "../SkuForm/index.jsx";
import { mockApi } from "@/services/mockApi.js";
import { editSku, newSku } from "@/features/sku/skuOperations.js";
import { P } from "@/services/catalog.js";
import { requestRefresh } from "@/app/navigation.js";
import { closeModal, toast } from "@/components/Modal/dialogStore.js";

export function SkuEditorDialog({ initialDraft, parent, skuId, oldPrice }) {
  const [draft, setDraft] = useState(initialDraft);
  const [error, setError] = useState("");
  const saving = useRef(false);
  const [priceOpen, setPriceOpen] = useState(
    () => !window.matchMedia("(max-width: 760px)").matches,
  );

  async function save(event) {
    event.preventDefault();
    event.stopPropagation();
    if (saving.current) return;
    saving.current = true;
    setError("");
    const data = skuDraftForSave(draft);
    try {
      await mockApi.transaction((db) =>
        skuId ? editSku(db, skuId, data) : newSku(db, P(parent.id, db), data),
      );
      closeModal();
      requestRefresh();
      toast(skuId ? "Đã lưu thay đổi SKU." : "Đã thêm SKU.");
    } catch (problem) {
      setError("Chưa lưu: " + (problem.message || String(problem)));
    } finally {
      saving.current = false;
    }
  }

  const footer = (
    <>
      <div
        id="skuSaveError"
        className={"sku-save-error" + (error ? "" : " hide")}
        role="alert"
      >
        {error}
      </div>
      <div className="sku-footer-actions">
        <ActionButton
          label="Hủy"
          action="close-modal"
          options={{ onClick: closeModal }}
        />
        <button
          type="submit"
          className="primary"
          form="skuModalForm"
          data-action="save-sku"
        >
          {skuId ? "Lưu thay đổi" : "Thêm SKU"}
        </button>
      </div>
    </>
  );
  return (
    <Modal
      title={skuId ? "Chỉnh sửa SKU" : "Thêm SKU mới"}
      footer={footer}
      className={"sku-modal" + (priceOpen ? "" : " price-collapsed")}
      headerActions={
        <>
          <button
            type="button"
            className="small price-toggle"
            data-action="toggle-price-pane"
            aria-controls="skuPricePanel"
            aria-expanded={priceOpen}
            onClick={() => setPriceOpen((open) => !open)}
          >
            {priceOpen ? "Ẩn cách tính ›" : "‹ Hiện cách tính"}
          </button>
          <button
            type="button"
            className="small"
            data-action="close-modal"
            aria-label="Đóng"
            onClick={closeModal}
          >
            ✕
          </button>
        </>
      }
    >
      <form id="skuModalForm" noValidate onSubmit={save}>
        <SkuForm
          x={draft}
          scope="modal"
          parent={parent}
          editing={Boolean(skuId)}
          oldPrice={oldPrice}
          onDraft={setDraft}
        />
      </form>
    </Modal>
  );
}
