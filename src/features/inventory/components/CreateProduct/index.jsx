import { AppLink } from "@/components/AppLink";
import { PageHeading } from "@/components/PageHeading";
import { ActionButton } from "@/components/ActionButton";
import { Panel } from "@/components/Panel";
import { useState } from "react";
import { blankSku, skuDraftForSave } from "@/features/sku/createDraft.js";
import { ParentFields } from "../ParentFields/index.jsx";
import { SkuDraftList } from "@/features/sku/components/SkuDraftList/index.jsx";
import { nonneg } from "@/utils/format.js";
import { mockApi } from "@/services/mockApi.js";
import { newProduct } from "@/features/inventory/inventoryOperations.js";
import { newSku } from "@/features/sku/skuOperations.js";
import { navigateTo } from "@/app/navigation.js";
import { toast } from "@/components/Modal/dialogStore.js";
export function CreateProduct() {
  const [parent, setParent] = useState({
    name: "",
    cat: "N",
    sub: "Nhẫn nữ",
    material: "Xi Vàng",
    pattern: "Hột màu",
    group: "N2",
    images: [],
  });
  const [drafts, setDrafts] = useState(() => [blankSku()]);
  const [saving, setSaving] = useState(false);
  const totalStock = drafts.reduce(
    (total, draft) => total + (nonneg(draft.stock) ? draft.stock : 0),
    0,
  );
  function append() {
    setDrafts((previous) => [...previous, blankSku()]);
  }
  function replace(next) {
    setDrafts((previous) =>
      previous.map((current) => (current.key === next.key ? next : current)),
    );
  }
  async function save(event) {
    event.preventDefault();
    event.stopPropagation();
    if (saving) return;
    setSaving(true);
    try {
      const id = await mockApi.transaction((db) => {
        const product = newProduct(db, parent);
        for (const draft of drafts) newSku(db, product, skuDraftForSave(draft));
        return product.id;
      });
      navigateTo("/inventory/" + id);
      toast("Đã tạo sản phẩm và các SKU ban đầu.");
    } catch (error) {
      toast(error.message, true);
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageHeading
        title="Thêm hàng nhập kho"
        description="Tạo sản phẩm cha và nhiều SKU trong một lần."
        actions={<AppLink to="/inventory" label="← Danh sách" />}
      />
      <form id="createParentForm" onSubmit={save}>
        <div className="sticky-tools">
          <strong>Thông tin sản phẩm & SKU</strong>
          <span className="grow" />
          <ActionButton
            label="＋ Thêm SKU"
            action="append-sku"
            className="small"
            options={{
              onClick: append,
            }}
          />
          <button type="submit" className="primary" disabled={saving}>
            Thêm mới
          </button>
        </div>
        <Panel>
          <h2>Thông tin chung & phân loại</h2>
          <div id="parentFields">
            <ParentFields p={parent} onDraft={setParent} warnDuplicate />
          </div>
        </Panel>
        <div id="createSkuList">
          <SkuDraftList
            parent={parent}
            drafts={drafts}
            onDraft={replace}
            onRemove={(key) =>
              setDrafts((previous) =>
                previous.length > 1
                  ? previous.filter((draft) => draft.key !== key)
                  : previous,
              )
            }
          />
        </div>
        <div className="row">
          <ActionButton
            label="＋ Thêm một SKU khác"
            action="append-sku"
            className=""
            options={{
              onClick: append,
            }}
          />
          <span id="createTotals" className="muted">
            {drafts.length} SKU · Tổng tồn {totalStock}
          </span>
        </div>
        <div className="form-actions">
          <a href="#/inventory" className="pill-link">
            Hủy
          </a>
          <button type="submit" className="primary" disabled={saving}>
            Thêm mới
          </button>
        </div>
      </form>
    </>
  );
}
