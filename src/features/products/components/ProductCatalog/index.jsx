import { go } from "@/app/navigation.js";
import { toast } from "@/components/Modal/dialogStore.js";
import { lower } from "@/utils/format.js";
import { PageHeading } from "@/components/PageHeading";
import { Metric } from "@/components/Metric";
import { TextInput } from "@/components/TextInput";
import { SelectInput } from "@/components/SelectInput";
import { ActionButton } from "@/components/ActionButton";
import { Panel } from "@/components/Panel";
import { useState } from "react";
import { db } from "@/services/storage.js";
import { statPrice } from "@/features/pricing/summarizePricing.js";
import { productFilters, setProductFilters } from "../../catalogFilters.js";
import {
  catNames,
  materials,
  patterns,
  supplierList,
} from "@/data/defaultSettings.js";
import { ProductResults } from "@/features/products/components/ProductResults/index.jsx";
export function ProductCatalog() {
  const [filters, setFilters] = useState(productFilters);
  function change(patch) {
    const next = {
      ...filters,
      ...patch,
    };
    setProductFilters(next);
    setFilters(next);
  }
  function filter(event) {
    change({
      [event.currentTarget.name]: event.currentTarget.value,
      page: 1,
    });
  }
  function clear() {
    change({
      q: "",
      cat: "",
      sub: "",
      mat: "",
      pattern: "",
      supplier: "",
      stock: "",
      page: 1,
    });
  }
  function scan(event) {
    event.preventDefault();
    const query = event.currentTarget.elements.scan.value.trim();
    const match = db.skus.find(
      (sku) => lower(sku.code) === lower(query) || sku.barcode === query,
    );
    if (match) go("/products/" + match.id);
    else toast("Không tìm thấy SKU hoặc mã vạch.", true);
  }
  return (
    <>
      <PageHeading
        title="Sản phẩm"
        description="Tra cứu từng SKU, giá bán, tồn kho và lịch sử. Chỉnh sửa tại Hàng nhập kho."
      />
      <div className="metrics">
        <Metric label="Tất cả SKU" value={db.skus.length} />
        <Metric
          label="Sắp hết hàng"
          value={db.skus.filter((s) => s.stock > 0 && s.stock <= 2).length}
        />
        <Metric
          label="Hết hàng"
          value={db.skus.filter((s) => s.stock === 0).length}
        />
        <Metric
          label="Ngoại lệ / thủ công"
          value={statPrice().except + " / " + statPrice().manual}
        />
      </div>
      <Panel className="catalog-panel">
        <form id="scanForm" className="row start" onSubmit={scan}>
          <div className="grow">
            <TextInput
              name="scan"
              initialValue=""
              options={{
                placeholder: "Quét mã / nhập mã vạch hoặc SKU chính xác",
                required: true,
              }}
            />
          </div>
          <button className="primary" type="submit">
            Tra cứu mã
          </button>
        </form>
        <div className="divider" />
        <div id="productFilters" className="filter-row">
          <TextInput
            name="q"
            initialValue={filters.q}
            options={{
              placeholder: "Tìm tên, SKU, barcode, KT…",
              value: filters.q,
              onChange: filter,
            }}
          />
          <SelectInput
            name="cat"
            choices={[["", "Danh mục"], ...Object.entries(catNames)]}
            initialValue={filters.cat}
            options={{
              value: filters.cat,
              onChange: filter,
            }}
          />
          <SelectInput
            name="sub"
            choices={[
              ["", "Danh mục con"],
              ...Array.from(
                new Set(db.products.map((p) => p.sub).filter(Boolean)),
              ),
            ]}
            initialValue={filters.sub}
            options={{
              value: filters.sub,
              onChange: filter,
            }}
          />
          <SelectInput
            name="mat"
            choices={[["", "Chất liệu"], ...materials]}
            initialValue={filters.mat}
            options={{
              value: filters.mat,
              onChange: filter,
            }}
          />
          <SelectInput
            name="pattern"
            choices={[["", "Mẫu"], ...patterns]}
            initialValue={filters.pattern}
            options={{
              value: filters.pattern,
              onChange: filter,
            }}
          />
          <SelectInput
            name="supplier"
            choices={[["", "Nhà cung cấp"], ...supplierList]}
            initialValue={filters.supplier}
            options={{
              value: filters.supplier,
              onChange: filter,
            }}
          />
          <SelectInput
            name="stock"
            choices={[
              ["", "Tất cả tồn"],
              ["low", "Sắp hết"],
              ["out", "Hết hàng"],
              ["ok", "Còn hàng"],
            ]}
            initialValue={filters.stock}
            options={{
              value: filters.stock,
              onChange: filter,
            }}
          />
          <ActionButton
            label="Xóa lọc"
            className="small"
            options={{
              onClick: clear,
            }}
          />
        </div>
        <div
          className="row"
          style={{
            margin: "0 0 13px",
          }}
        >
          <small>Chọn chế độ hiển thị</small>
          <div
            className="tabs"
            style={{
              margin: "0",
            }}
          >
            <ActionButton
              label="Bảng"
              className={filters.view === "table" ? "active" : ""}
              options={{
                onClick: () =>
                  change({
                    view: "table",
                  }),
              }}
            />
            <ActionButton
              label="Thẻ"
              className={filters.view === "cards" ? "active" : ""}
              options={{
                onClick: () =>
                  change({
                    view: "cards",
                  }),
              }}
            />
          </div>
        </div>
        <div id="productResults">
          <ProductResults
            filters={filters}
            onPage={(page) =>
              change({
                page,
              })
            }
          />
        </div>
      </Panel>
    </>
  );
}
