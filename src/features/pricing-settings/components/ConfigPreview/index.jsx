import { Metric } from "@/components/Metric";
import { Notice } from "@/components/Notice";
import { Tag } from "@/components/Tag";
import { DataTable } from "@/components/DataTable";
import { vnd } from "@/utils/format.js";

export function ConfigPreview({ plan }) {
  const changed = plan.rows.filter((r) => r.before.final !== r.after.final),
    g = plan.rows.filter((r) => r.before.group !== r.after.group),
    f = plan.rows.filter((r) => r.before.forced !== r.after.forced);
  const warnings = plan.rows.filter((r) => r.after.group === "—");
  return (
    <>
      <div className="metrics">
        <Metric label="SKU" value={plan.rows.length} />
        <Metric label="Đổi giá bán" value={changed.length} />
        <Metric label="Đổi nhóm" value={g.length} />
        <Metric label="Đổi diện cưỡng chế" value={f.length} />
      </div>
      {plan.blocking.length ? (
        <Notice variant="bad">
          {"Không thể áp dụng: " +
            plan.blocking.length +
            " SKU không tính được giá hoặc quy đổi."}
        </Notice>
      ) : (
        <Notice variant="good">
          {
            "Có thể áp dụng đồng bộ. Giá bán thủ công, nguồn nhập, mã SKU và tồn không bị ghi đè."
          }
        </Notice>
      )}
      {warnings.length ? (
        <Notice variant="warn">
          {warnings.length +
            " SKU không xác định được nhóm giá; cảnh báo, không tự đổi mã."}
        </Notice>
      ) : (
        ""
      )}
      {plan.currentChange ? (
        <Notice variant="warn">
          {"Mốc bạc hiện tại thay đổi: ngoại lệ đợt cũ hết hiệu lực."}
        </Notice>
      ) : (
        ""
      )}
      <DataTable
        headings={[
          "SKU",
          "Giá gốc trước → sau",
          "Nhóm trước → sau",
          "Giá tự động trước → sau",
          "Giá áp dụng trước → sau",
          "Trạng thái",
        ]}
        rows={plan.rows.map((r) => [
          <>
            {String(r.code ?? "")}
            <span className="subtxt">{String(r.name ?? "")}</span>
          </>,
          vnd(r.before.cost) + " → " + vnd(r.after.cost),
          String(r.before.group ?? "") + " → " + String(r.after.group ?? ""),
          vnd(r.before.auto) + " → " + vnd(r.after.auto),
          vnd(r.before.final) + " → " + vnd(r.after.final),
          r.err || r.after.error ? (
            <span className="red">
              {String((r.err || r.after.error) ?? "")}
            </span>
          ) : r.after.forced ? (
            <Tag label="Cưỡng chế" variant="good" />
          ) : r.after.exception ? (
            <Tag label="Ngoại lệ" variant="warn" />
          ) : (
            "—"
          ),
        ])}
      />
    </>
  );
}
