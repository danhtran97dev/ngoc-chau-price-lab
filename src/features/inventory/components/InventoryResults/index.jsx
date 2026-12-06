import { AppLink } from "@/components/AppLink";
import { DataTable } from "@/components/DataTable";
import { db } from "@/services/storage.js";
import { lower, vnd } from "@/utils/format.js";
import { SS } from "@/services/catalog.js";
import { result } from "@/features/pricing/priceSnapshot.js";
import { catNames } from "@/data/defaultSettings.js";
export function InventoryResults({ filters }) {
  const f = filters;
  const p = db.products.filter(
    (p) =>
      lower([p.name, ...SS(p.id).map((s) => s.code)].join(" ")).includes(
        lower(f.q),
      ) &&
      (!f.cat || p.cat === f.cat) &&
      (!f.mat || p.material === f.mat) &&
      (!f.stock ||
        SS(p.id).some((s) =>
          f.stock === "out" ? s.stock === 0 : s.stock > 0 && s.stock <= 2,
        )),
  );
  return (
    <DataTable
      headings={[
        "Hàng nhập kho",
        "Số SKU",
        "Giá bán",
        "Tổng tồn",
        "Phân loại",
        "",
      ]}
      rows={p.map((p) => {
        const ss = SS(p.id),
          v = ss.map((s) => result(s).final).filter(Number.isFinite);
        return [
          <>
            <AppLink
              to={"/inventory/" + p.id}
              label={p.name}
              className="product-link"
            />
            <span className="subtxt">
              {String(p.source ?? "")}
              {" · "}
              {String(p.group ?? "")}
            </span>
          </>,
          ss.length,
          v.length
            ? Math.min(...v) === Math.max(...v)
              ? vnd(v[0])
              : vnd(Math.min(...v)) + " – " + vnd(Math.max(...v))
            : "—",
          ss.reduce((n, s) => n + s.stock, 0),
          <>
            {catNames[p.cat]}
            <div className="subtxt">
              {p.material} · {p.pattern}
            </div>
          </>,
          <AppLink to={"/inventory/" + p.id} label="Quản lý SKU" />,
        ];
      })}
    />
  );
}
