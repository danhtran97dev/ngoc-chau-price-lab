import { go } from "@/app/navigation.js";
import {
  productFilters,
  setProductFilters,
} from "@/features/products/catalogFilters.js";
import { PageHeading } from "@/components/PageHeading";
import { ActionButton } from "@/components/ActionButton";
import { DataTable } from "@/components/DataTable";
import { Panel } from "@/components/Panel";
import { supplierList } from "@/data/defaultSettings.js";
import { db } from "@/services/storage.js";
import { vnd } from "@/utils/format.js";
export function SupplierDirectory() {
  return (
    <>
      <PageHeading
        title="Nguồn hàng"
        description="Chỉ dùng NCC giả lập; nguồn hàng trong CMS chưa hoàn thiện và không có liên kết SKU."
      />
      <Panel>
        <DataTable
          headings={[
            "Nhà cung cấp",
            "Số SKU",
            "Tổng tồn kho",
            "Giá thực tế theo lịch sử mô phỏng",
            "",
          ]}
          rows={supplierList.map((id) => {
            const ss = db.skus.filter((s) => s.supplier === id);
            return [
              <>
                <strong>{id}</strong>
                <div className="subtxt">
                  {"Nhà cung cấp "}
                  {id.slice(-2)}
                  {" (giả lập)"}
                </div>
              </>,
              ss.length,
              ss.reduce((a, s) => a + s.stock, 0),
              vnd(
                db.receipts
                  .filter((r) => r.supplier === id)
                  .reduce((a, r) => a + r.cost * r.quantity, 0),
              ),
              <ActionButton
                label="Xem SKU"
                action="supplier-filter"
                className="small"
                options={{
                  "data-id": id,
                  onClick: () => {
                    setProductFilters({
                      ...productFilters,
                      supplier: id,
                      page: 1,
                    });
                    go("/products");
                  },
                }}
              />,
            ];
          })}
        />
      </Panel>
    </>
  );
}
