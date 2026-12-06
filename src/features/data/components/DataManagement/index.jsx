import { useRef } from "react";
import { confirmation, toast } from "@/components/Modal/dialogStore.js";
import { validateImport } from "@/features/data/validateSnapshot.js";
import { mockApi } from "@/services/mockApi.js";
import { resetProductFilters } from "@/features/products/catalogFilters.js";
import { resetInventoryFilters } from "@/features/inventory/catalogFilters.js";
import { setCalculatorDraft } from "@/features/pricing/calculatorDraft.js";
import { requestRefresh, go } from "@/app/navigation.js";
import { exportSnapshot } from "../../exportSnapshot.js";
import { PageHeading } from "@/components/PageHeading";
import { KeyValueList } from "@/components/KeyValueList";
import { Notice } from "@/components/Notice";
import { ActionButton } from "@/components/ActionButton";
import { Panel } from "@/components/Panel";
import { KEY, storageOK, db } from "@/services/storage.js";
export function DataManagement() {
  const upload = useRef(null);
  function resetDrafts() {
    resetProductFilters();
    resetInventoryFilters();
    setCalculatorDraft(null);
  }
  async function importSnapshot(event) {
    const file = event.currentTarget.files[0];
    if (!file) return;
    try {
      const snapshot = JSON.parse(await file.text());
      validateImport(snapshot);
      confirmation(
        "Khôi phục dữ liệu?",
        "Dữ liệu v0.9.0 hiện tại sẽ được thay thế bằng bản sao đã chọn.",
        async () => {
          await mockApi.importSnapshot(snapshot);
          resetDrafts();
          requestRefresh();
          toast("Đã khôi phục dữ liệu.");
        },
      );
    } catch (error) {
      toast("Không nhập được: " + error.message, true);
    }
  }
  function reset() {
    confirmation(
      "Khôi phục mặc định?",
      "Xóa mọi thay đổi của bản v0.9.0 trên trình duyệt này.",
      async () => {
        await mockApi.reset();
        resetDrafts();
        go("/overview");
        toast("Đã reset dữ liệu thử nghiệm.");
      },
    );
  }
  return (
    <>
      <PageHeading
        title="Dữ liệu thử nghiệm"
        description="Dữ liệu độc lập, không kết nối CMS hay tài khoản thật."
      />
      <Panel>
        <h2>Trạng thái lưu trữ</h2>
        <KeyValueList
          pairs={[
            ["Namespace", KEY],
            [
              "Trạng thái",
              storageOK
                ? "Đang lưu trên trình duyệt"
                : "Chỉ lưu tạm trong phiên (xuất JSON để giữ dữ liệu)",
            ],
            ["Sản phẩm cha", db.products.length],
            ["SKU", db.skus.length],
            ["SKU tham khảo CMS", db.skus.filter((s) => s.observed).length],
            ["SKU giả lập", db.skus.filter((s) => !s.observed).length],
            ["Lô nhập", db.receipts.length],
            ["Sự kiện", db.events.length],
            ["Phiên bản cấu hình", db.settings.version],
          ]}
        />
        <Notice variant="warn">
          {
            "LocalStorage phụ thuộc trình duyệt và vị trí file. Có thể mất khi xóa dữ liệu trình duyệt hoặc đổi đường dẫn. Hãy xuất bản sao JSON trước khi reset."
          }
        </Notice>
        <div className="row start">
          <ActionButton
            label="Xuất bản sao JSON"
            action="export-json"
            options={{
              onClick: exportSnapshot,
            }}
          />
          <ActionButton
            label="Khôi phục từ JSON"
            action="import-json"
            options={{
              onClick: () => upload.current?.click(),
            }}
          />
          <input
            type="file"
            id="importFile"
            ref={upload}
            onChange={importSnapshot}
            accept="application/json,.json"
            className="hide"
          />
        </div>
      </Panel>
      <Panel className="danger-zone">
        <h2>Khôi phục mặc định</h2>
        <p>
          Xóa dữ liệu của riêng prototype v0.9.0 và khởi tạo lại 38 SKU. Không
          ảnh hưởng phiên bản cũ.
        </p>
        <ActionButton
          label="Reset dữ liệu thử nghiệm"
          action="reset"
          options={{
            onClick: reset,
          }}
          className="danger"
        />
      </Panel>
      <Panel>
        <h2>Giới hạn của bản thử nghiệm</h2>
        <p className="muted">
          Không có backend, xác thực, in thật, công nợ, đơn hàng hoặc dữ liệu
          đồng thời nhiều người. Ảnh CMS chỉ ghi nhận số lượng; bản này sử dụng
          hình minh họa, không có chức năng tải ảnh. Mã tự sinh là thuật toán
          giả lập, không phải chuẩn chính thức.
        </p>
      </Panel>
    </>
  );
}
