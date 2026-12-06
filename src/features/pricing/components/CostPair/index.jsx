import { db } from "@/services/storage.js";
import { latestReference, convert } from "@/features/pricing/engine.js";
import { vnd } from "@/utils/format.js";
export function CostPair({ s, r, settings = db.settings }) {
  const equal = settings.base === settings.current,
    ref = !r.forced && !equal ? latestReference(s, settings.current) : null;
  const current = r.forced
    ? null
    : equal
      ? s.cost
      : ref
        ? ref.cost
        : convert(s.cost, settings.current, settings.base);
  const card = (title, silver, cost, active, desc) => (
    <div className={"purchase-card " + (active ? "active" : "")}>
      <span className="purchase-label">{title}</span>
      <small>
        {"Mốc "}
        {vnd(silver)}
      </small>
      <strong>{cost == null ? "—" : vnd(cost)}</strong>
      <small className="purchase-status">
        {active ? "✓ Đang sử dụng" : desc}
      </small>
    </div>
  );
  return (
    <>
      {card(
        "Giá nhập theo bạc gốc",
        settings.base,
        s.cost,
        !r.exception,
        "Giá chuẩn",
      )}
      {card(
        "Giá nhập theo bạc hiện tại",
        settings.current,
        current,
        r.exception,
        r.forced
          ? "Không quy đổi (dưới ngưỡng)"
          : equal
            ? "Cùng mốc bạc gốc"
            : ref
              ? "Giá nhập gần nhất tại mốc này"
              : "Quy đổi từ giá gốc",
      )}
    </>
  );
}
