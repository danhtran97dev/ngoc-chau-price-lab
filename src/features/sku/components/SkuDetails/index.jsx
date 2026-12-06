import { AppLink } from "@/components/AppLink";
import { PageHeading } from "@/components/PageHeading";
import { Panel } from "@/components/Panel";
import { StockTag } from "@/components/StockTag";
import { KeyValueList } from "@/components/KeyValueList";
import { Notice } from "@/components/Notice";
import { ActionButton } from "@/components/ActionButton";
import { SelectInput } from "@/components/SelectInput";
import { useState } from "react";
import { P } from "@/services/catalog.js";
import { result } from "@/features/pricing/priceSnapshot.js";
import { ProductPhoto } from "@/components/ProductPhoto/index.jsx";
import { vnd } from "@/utils/format.js";
import { catNames } from "@/data/defaultSettings.js";
import { Fragment } from "react";
import { db } from "@/services/storage.js";
import { PriceBreakdown } from "@/features/pricing/components/PriceBreakdown/index.jsx";
import { SkuReferenceTable } from "@/features/sku/components/SkuReferenceTable/index.jsx";
import { ReceiptTable } from "@/features/history/components/ReceiptTable/index.jsx";
import { SkuEventList } from "@/features/sku/components/SkuEventList/index.jsx";
export function SkuDetails({ s }) {
  const [tab, setTab] = useState("price");
  const [historyFilter, setHistoryFilter] = useState("all");
  const p = P(s.productId),
    r = result(s);
  const source = s.observed;
  return (
    <>
      <PageHeading
        title={String(p.name ?? "")}
        description={
          String(s.code ?? "") + " · Barcode " + String(s.barcode ?? "")
        }
        actions={
          <>
            <AppLink to="/products" label="← Danh sách" />
            <AppLink to={"/inventory/" + p.id} label="Hàng nhập kho" />
          </>
        }
      />
      <div className="split">
        <Panel>
          <ProductPhoto p={p} s={s} />
        </Panel>
        <Panel>
          <div className="row">
            <h2>{String(s.code ?? "")}</h2>
            <StockTag quantity={s.stock} />
          </div>
          <div className="read-price">{vnd(r.final)}</div>
          <div className="grid2">
            <KeyValueList
              pairs={[
                ["Mã vạch", String(s.barcode ?? "")],
                ["Nhà cung cấp", String(s.supplier ?? "")],
                ["Tồn kho", s.stock],
                ["Số tem giả lập", s.printed],
              ]}
            />
            <KeyValueList
              pairs={[
                ["Danh mục", catNames[p.cat]],
                ["Chất liệu", String(p.material ?? "")],
                ["Mẫu", String(p.pattern ?? "")],
                ...(s.size ? [["Kích cỡ", `${s.sizeType} ${s.size}`]] : []),
                ...(s.weight
                  ? [["Trọng lượng", String(s.weight ?? "") + " chỉ"]]
                  : []),
              ]}
            />
          </div>
          <div className="divider" />
          {source ? (
            <Notice>
              {"Tham khảo CMS: giá nhập " +
                vnd(source.cost) +
                " · giá bán " +
                vnd(source.sale) +
                " · tồn " +
                source.stock +
                ". Mốc bạc và NCC trong bản thử là giả định."}
            </Notice>
          ) : (
            <small>Dữ liệu SKU giả lập.</small>
          )}
          {r.group.parent !== p.group ? (
            <Notice variant="warn">
              {"Nhóm tính hiện tại " +
                String((r.group.full || "—") ?? "") +
                " khác nhóm cha " +
                String(p.group ?? "") +
                ". Giữ nguyên mã và sản phẩm cha."}
            </Notice>
          ) : (
            ""
          )}
        </Panel>
      </div>
      <div className="sticky-tools tab-bar">
        {[
          ["price", "Cấu thành giá"],
          ["refs", "Lịch sử giá nhập"],
          ["history", "Lịch sử SKU"],
        ].map(([k, t], itemIndex) => (
          <Fragment key={itemIndex}>
            <ActionButton
              label={t}
              action="detail-tab"
              className={tab === k ? "active" : ""}
              options={{
                "data-tab": k,
                onClick: () => setTab(k),
                "data-id": s.id,
              }}
            />
          </Fragment>
        ))}
      </div>
      {tab === "price" ? (
        <div className="split">
          <Panel>
            <h2>Thông tin giá nhập</h2>
            <KeyValueList
              pairs={[
                ["Giá nhập", vnd(s.anchor.cost)],
                ["Giá bạc của giá nhập", vnd(s.anchor.silver)],
                ["Giá nhập quy về bạc gốc", vnd(s.cost)],
                ["Mốc bạc gốc hiện hành", vnd(db.settings.base)],
                ["Bạc hiện tại", vnd(db.settings.current)],
                ...(!r.forced
                  ? [["Giá quy đổi sang bạc hiện tại", vnd(r.current)]]
                  : []),
                ["Nhóm giá tính lại", String((r.group.full || "—") ?? "")],
              ]}
            />
            {r.group.error ? (
              <Notice variant="warn">{String(r.group.error ?? "")}</Notice>
            ) : (
              ""
            )}
            <p>
              <AppLink
                to={"/inventory/" + p.id}
                label="Về Hàng nhập kho để chỉnh sửa"
              />
            </p>
          </Panel>
          <Panel>
            <h2>Chi tiết cách tính</h2>
            <PriceBreakdown s={s} r={r} />
          </Panel>
        </div>
      ) : tab === "refs" ? (
        <Panel>
          <h2>Lịch sử cập nhật giá nhập</h2>
          <SkuReferenceTable s={s} />
          <h2
            style={{
              marginTop: "20px",
            }}
          >
            Lịch sử nhập
          </h2>
          <ReceiptTable rows={db.receipts.filter((x) => x.skuId === s.id)} />
        </Panel>
      ) : (
        <Panel>
          <div className="row">
            <h2>Lịch sử SKU</h2>
            <SelectInput
              name="eventFilter"
              choices={[
                ["all", "Tất cả"],
                ["create", "Khởi tạo"],
                ["stock", "Nhập / giảm tồn"],
                ["reference", "Cập nhật giá nhập"],
                ["edit", "Cập nhật SKU"],
                ["price", "Thay đổi giá"],
              ]}
              initialValue={historyFilter}
              options={{
                id: "skuHistoryFilter",
                value: historyFilter,
                onChange: (event) => setHistoryFilter(event.target.value),
              }}
            />
          </div>
          <div id="skuHistory">
            <SkuEventList id={s.id} filter={historyFilter} />
          </div>
        </Panel>
      )}
    </>
  );
}
