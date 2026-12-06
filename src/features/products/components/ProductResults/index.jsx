import { ProductThumbnail } from "@/components/ProductThumbnail";
import { AppLink } from "@/components/AppLink";
import { StockTag } from "@/components/StockTag";
import { Tag } from "@/components/Tag";
import { DataTable } from "@/components/DataTable";
import { ActionButton } from "@/components/ActionButton";
import { matchSku } from "@/features/products/matchSku.js";
import { db } from "@/services/storage.js";
import { P } from "@/services/catalog.js";
import { result } from "@/features/pricing/priceSnapshot.js";
import { PreviousSale } from "@/features/pricing/components/PreviousSale/index.jsx";
import { CurrentSale } from "@/features/pricing/components/CurrentSale/index.jsx";
import { vnd } from "@/utils/format.js";
import { catNames } from "@/data/defaultSettings.js";
import { SaleListNote } from "@/features/pricing/components/SaleListNote/index.jsx";
export function ProductResults({ filters, onPage }) {
  let a = db.skus.filter((sku) => matchSku(sku, filters));
  const count = a.length,
    max = Math.max(1, Math.ceil(count / 20));
  const page = Math.min(max, Math.max(1, filters.page));
  a = a.slice((page - 1) * 20, page * 20);
  const body =
    filters.view === "cards" ? (
      <div className="card-grid">
        {a.length ? (
          a.map((s) => {
            const p = P(s.productId),
              r = result(s);
            return (
              <article key={s.id} className="sku-tile">
                <ProductThumbnail product={p} />
                <div>
                  <AppLink
                    to={"/products/" + s.id}
                    label={p.name}
                    className="product-link"
                  />
                  <span className="sku-code">{String(s.code ?? "")}</span>
                  <div className="subtxt">
                    {s.barcode}
                    {" · "}
                    {String(s.supplier ?? "")}
                  </div>
                </div>
                <div className="list-sale-card-pair">
                  <div>
                    <small>Giá cũ</small>
                    <PreviousSale s={s} r={r} />
                  </div>
                  <div>
                    <small>Giá mới</small>
                    <CurrentSale s={s} r={r} />
                  </div>
                </div>
                <div className="row">
                  <StockTag quantity={s.stock} />
                </div>
                <small>
                  {"Tồn "}
                  {s.stock}
                  {" · "}
                  {String((r.group.full || "—") ?? "")}
                </small>
              </article>
            );
          })
        ) : (
          <p className="muted">Không có dữ liệu.</p>
        )}
      </div>
    ) : (
      <DataTable
        headings={[
          "Sản phẩm / Mã SKU",
          "Giá gốc",
          "Giá cũ",
          "Giá mới",
          "Tồn kho",
          "Phân loại",
          "NCC",
          "Nhóm tính",
          "",
        ]}
        rows={a.map((s) => {
          const p = P(s.productId),
            r = result(s);
          return [
            <>
              <AppLink
                to={"/products/" + s.id}
                label={p.name}
                className="product-link"
              />
              <span className="sku-code">{String(s.code ?? "")}</span>
              <span className="subtxt">
                {s.barcode}
                {s.testId ? " · " + s.testId : ""}
                {" · "}
                {s.observed ? "Tham khảo CMS" : "Giả lập"}
              </span>
            </>,
            vnd(s.cost),
            <PreviousSale s={s} r={r} />,
            <CurrentSale s={s} r={r} />,
            <>
              {s.stock} <StockTag quantity={s.stock} />
            </>,
            <>
              {catNames[p.cat]}
              <span className="subtxt">
                {String(p.material ?? "")}
                {" · "}
                {String(p.pattern ?? "")}
              </span>
            </>,
            String(s.supplier ?? ""),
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
            <AppLink to={"/products/" + s.id} label="Chi tiết" />,
          ];
        })}
      />
    );
  return (
    <>
      <SaleListNote />
      {body}
      <div
        className="row"
        style={{
          marginTop: "14px",
        }}
      >
        <span className="page-no">
          {count ? (page - 1) * 20 + 1 + "–" + Math.min(page * 20, count) : "0"}
          {" / "}
          {count}
          {" SKU · Trang "}
          {page}/{max}
        </span>
        <div className="row">
          <ActionButton
            label="‹ Trước"
            className="small"
            options={{
              onClick: () => onPage(page - 1),
              disabled: !!(page === 1),
            }}
          />
          <ActionButton
            label="Sau ›"
            className="small"
            options={{
              onClick: () => onPage(page + 1),
              disabled: !!(page === max),
            }}
          />
        </div>
      </div>
    </>
  );
}
