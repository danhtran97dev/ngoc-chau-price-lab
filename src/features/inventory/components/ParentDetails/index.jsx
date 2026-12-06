import { openSku } from "@/features/sku/skuEditor.jsx";
import { openEditParent, openStock } from "../../inventoryDialogs.jsx";
import { AppLink } from "@/components/AppLink";
import { ActionButton } from "@/components/ActionButton";
import { PageHeading } from "@/components/PageHeading";
import { Panel } from "@/components/Panel";
import { KeyValueList } from "@/components/KeyValueList";
import { StockTag } from "@/components/StockTag";
import { Tag } from "@/components/Tag";
import { DataTable } from "@/components/DataTable";
import { SS } from "@/services/catalog.js";
import { result } from "@/features/pricing/priceSnapshot.js";
import { ProductPhoto } from "@/components/ProductPhoto/index.jsx";
import { catNames } from "@/data/defaultSettings.js";
import { vnd, safeResourceUrl } from "@/utils/format.js";
import { SaleListNote } from "@/features/pricing/components/SaleListNote/index.jsx";
import { PreviousSale } from "@/features/pricing/components/PreviousSale/index.jsx";
import { CurrentSale } from "@/features/pricing/components/CurrentSale/index.jsx";
export function ParentDetails({ p }) {
  const ss = SS(p.id),
    values = ss.map((s) => result(s).final).filter(Number.isFinite);
  return (
    <>
      <PageHeading
        title={String(p.name ?? "")}
        description={"Hàng nhập kho · " + String(p.source ?? "")}
        actions={
          <>
            <AppLink to="/inventory" label="← Danh sách" />
            <ActionButton
              label="Sửa thông tin cha"
              action="edit-parent"
              className=""
              options={{
                onClick: () => openEditParent(p),
                "data-id": p.id,
              }}
            />
          </>
        }
      />
      <div className="split">
        <Panel>
          <ProductPhoto p={p} />
        </Panel>
        <Panel>
          <h2>Thông tin chung</h2>
          <KeyValueList
            pairs={[
              ["Danh mục", catNames[p.cat]],
              ...(p.sub ? [["Danh mục con", String(p.sub ?? "")]] : []),
              ["Chất liệu", String(p.material ?? "")],
              ["Mẫu", String(p.pattern ?? "")],
              ["Loại", "Đồ món"],
              ["Nhóm trong tên", String(p.group ?? "")],
              ["Số SKU", ss.length],
              ["Tổng tồn", ss.reduce((n, s) => n + s.stock, 0)],
              [
                "Khoảng giá",
                values.length
                  ? vnd(Math.min(...values)) + " – " + vnd(Math.max(...values))
                  : "—",
              ],
            ]}
          />
          {p.sourceUrl ? (
            <p>
              <a
                target="_blank"
                rel="noopener"
                href={safeResourceUrl(p.sourceUrl)}
              >
                Nguồn tham khảo CMS ↗
              </a>
            </p>
          ) : (
            ""
          )}
        </Panel>
      </div>
      <div className="sticky-tools">
        <strong>
          {"Danh sách SKU · "}
          {ss.length}
        </strong>
        <span className="grow" />
        <ActionButton
          label="＋ Thêm SKU mới"
          action="new-sku"
          className="primary"
          options={{
            onClick: () => openSku(p),
            "data-id": p.id,
          }}
        />
      </div>
      <Panel>
        <SaleListNote />
        <DataTable
          headings={[
            "Mã SKU",
            "Giá gốc",
            "Giá cũ",
            "Giá mới",
            "NCC",
            "Tồn",
            "Nhóm tính",
            "Thao tác",
          ]}
          rows={ss.map((s) => {
            const r = result(s);
            return [
              <>
                <AppLink
                  to={"/products/" + s.id}
                  label={s.code}
                  className="sku-code"
                />
                <div className="subtxt">
                  {s.barcode}
                  {" · "}
                  {String(
                    (s.size ? `${s.sizeType} ${s.size}` : "Không kích cỡ") ??
                      "",
                  )}
                </div>
              </>,
              vnd(s.cost),
              <PreviousSale s={s} r={r} />,
              <>
                <CurrentSale s={s} r={r} />
                <div className="subtxt">
                  {"Xi "}
                  {vnd(s.xi)}
                  {" · Công "}
                  {vnd(s.labor)}
                </div>
              </>,
              String(s.supplier ?? ""),
              <>
                {s.stock} <StockTag quantity={s.stock} />
              </>,
              <>
                {String((r.group.full || "—") ?? "")}
                {r.group.parent !== p.group ? (
                  <div>
                    <Tag label="Lệch nhóm cha" variant="warn" />
                  </div>
                ) : (
                  ""
                )}
              </>,
              <div className="detail-actions">
                <ActionButton
                  label="Sửa"
                  action="edit-sku"
                  className="small"
                  options={{
                    onClick: () => openSku(p, s),
                    "data-id": s.id,
                  }}
                />
                <ActionButton
                  label="＋ Tồn"
                  action="add-stock"
                  className="small"
                  options={{
                    onClick: () => openStock(s),
                    "data-id": s.id,
                  }}
                />
                <ActionButton
                  label="− Tồn"
                  action="minus-stock"
                  className="small"
                  options={{
                    onClick: () => openStock(s, true),
                    "data-id": s.id,
                    ...(!s.stock
                      ? {
                          disabled: true,
                        }
                      : {}),
                  }}
                />
              </div>,
            ];
          })}
        />
      </Panel>
    </>
  );
}
