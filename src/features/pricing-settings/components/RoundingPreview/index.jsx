import { Notice } from "@/components/Notice";
import { previewMarks } from "@/features/pricing/engine.js";
import { assert, amount, money } from "@/utils/format.js";
export function RoundingPreview({ range, from }) {
  try {
    assert(
      amount(from) && amount(range.end) && range.end > from,
      "Khoảng chưa hợp lệ.",
    );
    const preview = previewMarks({
      ...range,
      from,
    });
    if (range.mode === "none")
      return (
        <div className="marks">
          Không làm tròn · giữ tiền hàng trước làm tròn.
        </div>
      );
    return (
      <div className="marks">
        <div className="row">
          <strong>Các mốc sinh ra</strong>
          <strong>{money(preview.count)} mốc</strong>
        </div>
        {preview.first.map(money).join(" · ")}
        {preview.count > 10 && " · … · " + preview.last.map(money).join(" · ")}
      </div>
    );
  } catch (error) {
    return <Notice variant="warn">{error.message}</Notice>;
  }
}
