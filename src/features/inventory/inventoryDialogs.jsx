import { ActionButton } from "@/components/ActionButton";
import { openModal, closeModal } from "@/components/Modal/dialogStore.js";
import { ParentEditor } from "./components/ParentEditor/index.jsx";
import { StockEditor } from "./components/StockEditor/index.jsx";
export function openEditParent(product) {
  openModal(
    "Cập nhật thông tin sản phẩm cha",
    <ParentEditor product={product} />,
    <>
      <ActionButton
        label="Hủy"
        action="close-modal"
        options={{
          onClick: closeModal,
        }}
      />
      <button type="submit" form="parentModalForm" className="primary">
        Lưu thay đổi
      </button>
    </>,
  );
}
export function openStock(sku, minus = false) {
  openModal(
    minus ? "Giảm tồn kho" : "Thêm tồn kho",
    <StockEditor sku={sku} minus={minus} />,
    null,
    true,
    {
      custom: true,
    },
  );
}
