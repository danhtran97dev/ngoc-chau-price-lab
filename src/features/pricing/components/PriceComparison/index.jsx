import { vnd } from "@/utils/format.js";
export function PriceComparison({ oldPrice, r }) {
  const next = r.error ? NaN : r.final;
  const valid = Number.isFinite(oldPrice) && Number.isFinite(next);
  const delta = valid ? next - oldPrice : NaN;
  const direction = delta > 0 ? "up" : delta < 0 ? "down" : "";
  const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
  const pct =
    valid && oldPrice > 0
      ? Math.abs((delta / oldPrice) * 100).toLocaleString("vi-VN", {
          maximumFractionDigits: 2,
        })
      : "";
  const diff = !valid
    ? "—"
    : delta === 0
      ? "Không thay đổi"
      : sign + vnd(Math.abs(delta)) + (pct ? " (" + sign + pct + "%)" : "");
  return (
    <div className="price-compare" data-price-compare="" aria-live="polite">
      <div className="price-compare-heading">So sánh giá bán trước và sau</div>
      <div className="price-compare-grid">
        <div className="price-compare-card">
          <small>Giá cũ · đang lưu</small>
          <strong data-old-price="">{vnd(oldPrice)}</strong>
        </div>
        <div className="price-compare-card new">
          <small>
            Giá mới · dự kiến
            {r.manual ? " (thủ công)" : ""}
          </small>
          <strong data-new-price="">{vnd(next)}</strong>
        </div>
      </div>
      <div className={"price-compare-delta " + direction}>
        <span>Chênh lệch</span>
        <strong data-price-delta="">{diff}</strong>
      </div>
      <small className="price-compare-note">
        {r.error
          ? "Chưa tính được giá mới."
          : r.manual
            ? "Giá bán áp dụng là giá nhập thủ công."
            : "Giá mới chỉ áp dụng khi nhấn Lưu thay đổi."}
      </small>
    </div>
  );
}
