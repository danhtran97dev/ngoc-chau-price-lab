import { assert, nonneg, pos } from "../../utils/format.js";
import { validateSettings, convert } from "../pricing/engine.js";
import { P } from "../../services/catalog.js";
import { result } from "../pricing/priceSnapshot.js";

export function validateImport(d) {
  assert(
    d?.schema === 8 &&
      Array.isArray(d.products) &&
      Array.isArray(d.skus) &&
      Array.isArray(d.receipts) &&
      Array.isArray(d.events) &&
      Array.isArray(d.configHistory) &&
      Array.isArray(d.operations),
    "Bản sao không đúng cấu trúc dữ liệu hỗ trợ.",
  );
  validateSettings(d.settings);
  const ids = new Set(),
    codes = new Set(),
    barcodes = new Set();
  for (const s of d.skus) {
    assert(
      P(s.productId, d) &&
        !ids.has(s.id) &&
        !codes.has(s.code) &&
        !barcodes.has(s.barcode),
      "SKU trùng hoặc không có sản phẩm cha.",
    );
    ids.add(s.id);
    codes.add(s.code);
    barcodes.add(s.barcode);
    assert(
      nonneg(s.stock) &&
        pos(s.cost) &&
        s.anchor &&
        Array.isArray(s.refs) &&
        s.refs.some((r) => r.id === s.stockRefId),
      "Dữ liệu SKU không hợp lệ.",
    );
    assert(
      convert(s.anchor.cost, d.settings.base, s.anchor.silver) === s.cost,
      "Giá gốc không khớp căn cứ.",
    );
    assert(!result(s, d).error, "Có SKU không tính được giá.");
  }
}
