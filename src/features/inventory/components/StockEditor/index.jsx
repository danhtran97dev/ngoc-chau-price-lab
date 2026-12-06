import { ActionButton } from "@/components/ActionButton";
import { KeyValueList } from "@/components/KeyValueList";
import { TextInput } from "@/components/TextInput";
import { FormField } from "@/components/FormField";
import Modal from "@/components/Modal";
import { useRef, useState } from "react";
import { P } from "@/services/catalog.js";
import { decrease, receive } from "@/features/inventory/inventoryOperations.js";
import { pos, uid, vnd } from "@/utils/format.js";
import { mockApi } from "@/services/mockApi.js";
import { closeModal, toast } from "@/components/Modal/dialogStore.js";
import { requestRefresh } from "@/app/navigation.js";
export function StockEditor({ sku, minus }) {
  const product = P(sku.productId);
  const reference = sku.anchor;
  const [qty, setQty] = useState("1");
  const [operation] = useState(uid);
  const saving = useRef(false);
  const quantity = Number(qty);
  const after = sku.stock + (minus ? -quantity : quantity);
  const valid = pos(quantity) && after >= 0;
  const step = (delta) => setQty(String(Math.max(1, (quantity || 1) + delta)));
  async function save(event) {
    event.preventDefault();
    event.stopPropagation();
    if (saving.current || !valid) return;
    saving.current = true;
    const print = event.nativeEvent.submitter?.value === "print";
    try {
      await mockApi.transaction((db) =>
        minus
          ? decrease(db, sku.id, quantity)
          : receive(db, sku.id, quantity, operation, print),
      );
      closeModal();
      requestRefresh();
      toast(minus ? "Đã giảm tồn." : "Đã thêm tồn, lưu giá và mốc bạc của lô.");
    } catch (error) {
      toast(error.message, true);
    } finally {
      saving.current = false;
    }
  }
  const footer = (
    <>
      <ActionButton
        label="Hủy"
        action="close-modal"
        options={{
          onClick: closeModal,
        }}
      />
      <button
        type="submit"
        form="stockForm"
        className="primary"
        name="action"
        value="stock"
        disabled={!valid}
      >
        {minus ? "Giảm tồn" : "Thêm tồn"}
      </button>
      {!minus && (
        <button
          type="submit"
          form="stockForm"
          name="action"
          value="print"
          disabled={!valid}
        >
          Thêm &amp; in (giả lập)
        </button>
      )}
    </>
  );
  return (
    <Modal
      title={minus ? "Giảm tồn kho" : "Thêm tồn kho"}
      narrow
      footer={footer}
      headerActions={
        <button
          type="button"
          className="small"
          data-action="close-modal"
          aria-label="Đóng"
          onClick={closeModal}
        >
          ✕
        </button>
      }
    >
      <div className="banner">
        <strong>{product.name}</strong>
        <br />
        <small>
          {sku.code} · {sku.supplier}
        </small>
      </div>
      <KeyValueList
        pairs={[
          ["Tồn kho hiện tại", sku.stock],
          ["Giá nhập gốc", vnd(sku.cost)],
          ...(!minus && reference
            ? [
                ["Giá nhập hiện hành", vnd(reference.cost)],
                ["Giá bạc của giá nhập", vnd(reference.silver)],
              ]
            : []),
        ]}
      />
      <form id="stockForm" onSubmit={save}>
        <div className="divider" />
        <FormField
          label={"Số lượng " + (minus ? "giảm" : "nhập thêm")}
          control={
            <div
              className="row"
              style={{
                flexWrap: "nowrap",
              }}
            >
              <ActionButton
                label="−"
                action="qty-minus"
                className=""
                options={{
                  onClick: () => step(-1),
                }}
              />
              <TextInput
                name="qty"
                initialValue={1}
                options={{
                  type: "number",
                  step: 1,
                  min: 1,
                  required: true,
                  value: qty,
                  onChange: (event) => setQty(event.target.value),
                }}
              />
              <ActionButton
                label="＋"
                action="qty-plus"
                className=""
                options={{
                  onClick: () => step(1),
                }}
              />
            </div>
          }
        />
        <div id="stockPreview">
          <KeyValueList pairs={[["Tồn kho dự kiến", valid ? after : "—"]]} />
        </div>
        {!minus && (
          <small>
            Giá và NCC không chỉnh ở đây. Muốn đổi giá nhập, quay lại sửa SKU.
          </small>
        )}
      </form>
    </Modal>
  );
}
