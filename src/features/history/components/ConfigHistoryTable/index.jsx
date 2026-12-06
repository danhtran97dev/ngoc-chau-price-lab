import { openConfigDetails } from "../../configDetails.jsx";
import { ActionButton } from "@/components/ActionButton";
import { DataTable } from "@/components/DataTable";
import { date, money } from "@/utils/format.js";
import { signed, direction } from "@/features/pricing/format.js";
export function ConfigHistoryTable({ rows }) {
  return (
    <DataTable
      headings={[
        "Thời điểm",
        "Nội dung",
        "Mốc bạc gốc",
        "Bạc hiện tại",
        "Tỷ lệ",
        "Phiên bản",
        "",
      ]}
      rows={rows.map((r) => [
        date(r.at),
        String(r.label ?? ""),
        money(r.before.base) + " → " + money(r.after.base),
        money(r.before.current) + " → " + money(r.after.current),
        signed(direction(r.before)) + " → " + signed(direction(r.after)),
        r.after.version,
        <ActionButton
          label="Chi tiết"
          action="config-detail"
          className="small"
          options={{
            "data-id": r.id,
            onClick: () => openConfigDetails(r),
          }}
        />,
      ])}
    />
  );
}
