import { AppLink } from "@/components/AppLink";
import { PageHeading } from "@/components/PageHeading";
import { TextInput } from "@/components/TextInput";
import { SelectInput } from "@/components/SelectInput";
import { ActionButton } from "@/components/ActionButton";
import { Panel } from "@/components/Panel";
import { useState } from "react";
import { inventoryFilters, setInventoryFilters } from "../../catalogFilters.js";
import { catNames, materials } from "@/data/defaultSettings.js";
import { InventoryResults } from "@/features/inventory/components/InventoryResults/index.jsx";
export function InventoryCatalog() {
  const [filters, setFilters] = useState(inventoryFilters);
  function change(patch) {
    const next = {
      ...filters,
      ...patch,
    };
    setInventoryFilters(next);
    setFilters(next);
  }
  function filter(event) {
    change({
      [event.currentTarget.name]: event.currentTarget.value,
    });
  }
  function clear() {
    change({
      q: "",
      cat: "",
      mat: "",
      stock: "",
    });
  }
  return (
    <>
      <PageHeading
        title="Hàng nhập kho"
        description="Quản lý sản phẩm cha, thêm/sửa SKU và tồn kho."
        actions={
          <AppLink
            to="/inventory/create"
            label="＋ Thêm hàng nhập kho"
            className="inventory-create"
          />
        }
      />
      <Panel className="catalog-panel">
        <div id="inventoryFilters" className="filter-row">
          <TextInput
            name="q"
            initialValue={filters.q}
            options={{
              placeholder: "Tìm tên sản phẩm hoặc SKU",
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
            name="mat"
            choices={[["", "Chất liệu"], ...materials]}
            initialValue={filters.mat}
            options={{
              value: filters.mat,
              onChange: filter,
            }}
          />
          <SelectInput
            name="stock"
            choices={[
              ["", "Tất cả tồn"],
              ["low", "Có SKU sắp hết"],
              ["out", "Có SKU hết hàng"],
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
        <div id="inventoryResults">
          <InventoryResults filters={filters} />
        </div>
      </Panel>
    </>
  );
}
