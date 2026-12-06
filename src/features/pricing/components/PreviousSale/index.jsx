import { previousSale } from "@/features/pricing/priceSnapshot.js";
import { vnd, date } from "@/utils/format.js";
export function PreviousSale({ s, r }) {
  const old = previousSale(s, r);
  return (
    <>
      <div className="list-sale-old" data-list-old-price="">
        {vnd(old.value)}
      </div>
      <small
        className="subtxt sale-origin"
        {...(old.at
          ? {
              title: String(date(old.at) ?? ""),
            }
          : {})}
      >
        {String(old.label ?? "")}
      </small>
    </>
  );
}
