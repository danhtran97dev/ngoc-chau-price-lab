import { Tag } from "@/components/Tag";
import { previousSale } from "@/features/pricing/priceSnapshot.js";
import { vnd } from "@/utils/format.js";
export function CurrentSale({ s, r }) {
  const old = previousSale(s, r);
  const valid =
    Number.isFinite(old.value) && Number.isFinite(r.final) && !r.error;
  const diff = valid ? r.final - old.value : 0;
  const sign = diff > 0 ? "+" : diff < 0 ? "−" : "";
  return (
    <>
      <strong className="list-sale-new" data-list-new-price="">
        {r.error ? "—" : vnd(r.final)}
      </strong>
      {valid ? (
        <div
          className={
            "sale-delta " +
            (diff > 0 ? "sale-up" : diff < 0 ? "sale-down" : "sale-same")
          }
          data-list-delta=""
        >
          {diff === 0 ? "Không đổi" : sign + vnd(Math.abs(diff))}
        </div>
      ) : (
        ""
      )}
      {r.manual ? <div className="subtxt">Thủ công</div> : ""}
      {r.error ? <Tag label="Lỗi" variant="bad" /> : ""}
    </>
  );
}
