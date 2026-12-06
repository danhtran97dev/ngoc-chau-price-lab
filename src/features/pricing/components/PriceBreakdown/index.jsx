import { Notice } from "@/components/Notice";
import { db } from "@/services/storage.js";
import { bandAt } from "@/features/pricing/engine.js";
import { precise, vnd } from "@/utils/format.js";
import { signed } from "@/features/pricing/format.js";
import { PriceComparison } from "@/features/pricing/components/PriceComparison/index.jsx";
export function PriceBreakdown({
  s,
  r,
  settings = db.settings,
  oldPrice = null,
}) {
  const g = r.group || {},
    gb = bandAt(settings, s.cost),
    same = !r.exception || r.source === s.cost;
  const signedMoney = (n) =>
    Number.isFinite(n)
      ? (n > 0 ? "+" : n < 0 ? "−" : "") + precise(Math.abs(n))
      : "—";
  const item = (label, val, cls = "") => (
    <div className={"flow-line " + cls}>
      <span>{label}</span>
      <strong>{val}</strong>
    </div>
  );
  const step = (i, title, body) => (
    <section className="price-step">
      <div className="price-step-title">
        <span className="step-no">{i}</span>
        <strong>{title}</strong>
      </div>
      {body}
    </section>
  );
  const groupBox = !same ? (
    <div className="group-computation">
      <strong>Giá phân nhóm (độc lập với giá bán)</strong>
      {item("Giá nhập gốc", vnd(s.cost))}
      {item(
        "Cộng theo bậc (+" + (gb?.rate ?? "—") + "%)",
        signedMoney(g.value - s.cost),
      )}
      {item("Giá phân nhóm (chưa làm tròn)", precise(g.value), "subtotal")}
    </div>
  ) : (
    ""
  );
  const mode = r.forced
    ? "Không điều chỉnh · dưới ngưỡng"
    : r.exception
      ? "Ngoại lệ · dùng giá theo bạc hiện tại"
      : r.effective
        ? "Có điều chỉnh (" + signed(r.effective) + ")"
        : "Không điều chỉnh";
  const reason = r.forced
    ? "Dưới ngưỡng " +
      vnd(settings.threshold) +
      ". Không quy đổi theo bạc hiện tại."
    : r.exception
      ? r.ref
        ? "Lấy giá nhập gần nhất tại bạc " + vnd(settings.current)
        : "Chưa có lịch sử tại mốc bạc hiện tại; quy đổi từ giá gốc."
      : "";
  const dir =
    r.rule?.mode === "none"
      ? "Không làm tròn"
      : r.rule?.dir === "up"
        ? "Lên"
        : r.rule?.dir === "down"
          ? "Xuống"
          : "Gần nhất";
  const steps = (
    <>
      <div className="price-mode">
        <strong>{mode}</strong>
        {reason ? <small>{String(reason ?? "")}</small> : ""}
      </div>
      {groupBox}
      {step(
        "01",
        "Giá nhập & cộng theo bậc",
        <>
          {item(
            r.exception
              ? "Giá nhập theo bạc hiện tại"
              : "Giá nhập theo bạc gốc",
            vnd(r.source),
          )}
          {item(
            "Cộng theo bậc (+" + (r.band?.rate ?? "—") + "%)",
            signedMoney(r.added),
          )}

          {item(
            same ? "Tiền hàng tạm tính / Giá phân nhóm" : "Tiền hàng tạm tính",
            precise(r.subtotal),
            "subtotal",
          )}
        </>,
      )}
      {step(
        "02",
        "Điều chỉnh theo giá bạc",
        <>
          {item(
            "Điều chỉnh (" + signed(r.effective) + ")",
            signedMoney(r.delta),
          )}
          {item("Tiền hàng sau điều chỉnh", precise(r.adjusted), "subtotal")}
        </>,
      )}
      {step(
        "03",
        "Làm tròn tiền hàng",
        <>
          {item(
            "Bộ " + r.roundSet + " · " + dir,
            signedMoney(r.rounded - r.adjusted),
          )}
          {item("Tiền hàng sau làm tròn", precise(r.rounded), "subtotal")}
        </>,
      )}
      {step(
        "04",
        "Cộng chi phí",
        <>
          {item("+ Tiền xi", vnd(s.xi))}
          {item("+ Tiền công", vnd(s.labor))}

          {item("Giá bán đề xuất", vnd(r.auto), "subtotal")}
        </>,
      )}
      {r.error ? <Notice variant="bad">{String(r.error ?? "")}</Notice> : ""}
    </>
  );
  return (
    <div
      className={oldPrice !== null ? "price-flow compare-flow" : "price-flow"}
    >
      {oldPrice !== null ? (
        <div className="price-steps-scroll">{steps}</div>
      ) : (
        steps
      )}
      {oldPrice !== null ? (
        <PriceComparison oldPrice={oldPrice} r={r} />
      ) : (
        <div className="price-final">
          <span>
            {"Giá bán áp dụng "}
            {r.manual ? "· thủ công" : ""}
          </span>
          <strong>{vnd(r.final)}</strong>
          {r.manual ? (
            <small>Giữ giá nhập tay khi cấu hình thay đổi.</small>
          ) : (
            ""
          )}
        </div>
      )}
    </div>
  );
}
