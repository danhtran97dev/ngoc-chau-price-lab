import { KeyValueList } from "@/components/KeyValueList";
import { db } from "@/services/storage.js";
import { date } from "@/utils/format.js";
export function SkuEventList({ id, filter }) {
  const rows = db.events
    .filter((e) => e.skuId === id && (filter === "all" || e.type === filter))
    .slice()
    .reverse();
  return rows.length ? (
    rows.map((e, itemIndex) => (
      <article key={itemIndex} className="history-event">
        <small>
          {date(e.at)}
          {" · Quản trị viên giả lập"}
        </small>
        <h3
          style={{
            margin: "5px 0",
          }}
        >
          {String(e.text ?? "")}
        </h3>
        <KeyValueList
          pairs={Object.entries(e.detail).map(([k, v]) => [
            String(k ?? ""),
            String(v ?? ""),
          ])}
        />
      </article>
    ))
  ) : (
    <div className="empty">Chưa có sự kiện.</div>
  );
}
