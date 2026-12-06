import { P } from "@/services/catalog.js";
import { lower } from "@/utils/format.js";
export function matchSku(s, f) {
  const p = P(s.productId);
  return (
    lower([p.name, s.code, s.barcode, s.testId, s.supplier].join(" ")).includes(
      lower(f.q),
    ) &&
    (!f.cat || p.cat === f.cat) &&
    (!f.sub || p.sub === f.sub) &&
    (!f.mat || p.material === f.mat) &&
    (!f.pattern || p.pattern === f.pattern) &&
    (!f.supplier || s.supplier === f.supplier) &&
    (!f.stock ||
      (f.stock === "low"
        ? s.stock > 0 && s.stock <= 2
        : f.stock === "out"
          ? s.stock === 0
          : s.stock > 2))
  );
}
