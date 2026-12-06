import { Tag } from "@/components/Tag";
import { DataTable } from "@/components/DataTable";
import { vnd, date } from "@/utils/format.js";
import { convert } from "@/features/pricing/engine.js";
import { db } from "@/services/storage.js";
export function SkuReferenceTable({ s }) {
  return (
    <DataTable
      headings={[
        "Giá thực tế",
        "Mốc bạc",
        "Quy về bạc gốc hiện hành",
        "NCC",
        "Thời điểm",
        "",
      ]}
      rows={s.refs
        .slice()
        .reverse()
        .map((r) => [
          vnd(r.cost),
          vnd(r.silver),
          vnd(convert(r.cost, db.settings.base, r.silver)),
          String(r.supplier ?? ""),
          date(r.at),
          r.id ===
          s.refs
            .filter(
              (v) => v.cost === s.anchor.cost && v.silver === s.anchor.silver,
            )
            .at(-1)?.id ? (
            <Tag label="Giá hiện hành" variant="good" />
          ) : (
            "—"
          ),
        ])}
    />
  );
}
