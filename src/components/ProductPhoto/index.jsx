import { ProductThumbnail } from "@/components/ProductThumbnail";
import { result } from "@/features/pricing/priceSnapshot.js";
import { safeResourceUrl, vnd, money, fmt } from "@/utils/format.js";
export function ProductPhoto({ p, s = null }) {
  const arr = s?.images?.length ? s.images : p.images || [];
  const pic = arr[0];
  const r = s ? result(s) : null;
  return (
    <>
      <div className="detail-photo">
        {pic ? (
          <img src={safeResourceUrl(String(pic ?? ""))} alt="Ảnh mẫu" />
        ) : (
          <ProductThumbnail product={p} large={true} />
        )}
        <div className="overlay-label">
          {s ? (
            <>
              {String(s.code ?? "")}
              <br />
            </>
          ) : (
            ""
          )}
          {String(p.name ?? "")}
          {s && r && !r.error ? (
            <>
              <br />
              {s.manual
                ? "Giá thủ công: " + vnd(r.final)
                : money(Math.round(r.rounded) / 1000) +
                  "k" +
                  (s.xi ? " xi " + fmt(s.xi / 1000) + "k" : "") +
                  (s.labor ? " công " + fmt(s.labor / 1000) + "k" : "")}
            </>
          ) : (
            ""
          )}
        </div>
      </div>
      <small>
        {pic
          ? "Ảnh cục bộ"
          : s?.observed?.skuPhoto
            ? "Ảnh riêng SKU (chỉ ghi nhận, chưa tải ảnh)"
            : p.photoCount
              ? "Ảnh chung sản phẩm cha (chưa tải ảnh)"
              : "Ảnh minh họa"}
      </small>
    </>
  );
}
