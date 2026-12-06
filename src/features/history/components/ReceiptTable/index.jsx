import { AppLink } from "@/components/AppLink";
import { DataTable } from "@/components/DataTable";
import { date, vnd, money } from "@/utils/format.js";
import { S } from "@/services/catalog.js";
export function ReceiptTable({ rows }) {
  return (
    <DataTable
      headings={[
        "Thời điểm",
        "SKU",
        "NCC",
        "Giá thực tế",
        "Mốc bạc",
        "Giá quy đổi lúc nhập",
        "Tồn trước → sau",
        "Số lượng",
      ]}
      rows={rows
        .slice()
        .reverse()
        .map((x) => [
          date(x.at),
          <AppLink
            to={"/products/" + x.skuId}
            label={S(x.skuId)?.code || x.skuId}
            className="sku-code"
          />,
          String(x.supplier ?? ""),
          vnd(x.cost),
          vnd(x.silver),
          <>
            {vnd(x.converted)}
            <div className="subtxt">
              {"Bạc gốc "}
              {money(x.base)}
            </div>
          </>,
          `${x.before} → ${x.after}`,
          <>
            {"+"}
            {x.quantity}
            <div className="subtxt">{String(x.type ?? "")}</div>
          </>,
        ])}
    />
  );
}
