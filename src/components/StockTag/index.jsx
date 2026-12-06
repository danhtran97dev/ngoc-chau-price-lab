import { Tag } from "@/components/Tag";
export function StockTag({ quantity: n }) {
  return n === 0 ? (
    <Tag label="Hết hàng" variant="bad" />
  ) : n <= 2 ? (
    <Tag label="Sắp hết" variant="warn" />
  ) : (
    <Tag label="Còn hàng" variant="good" />
  );
}
