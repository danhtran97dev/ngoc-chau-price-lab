import { assert, uid, when, pos, vnd } from "../../utils/format.js";
import { catNames, materials } from "../../data/defaultSettings.js";
import { S } from "../../services/catalog.js";
import { convert } from "../pricing/engine.js";
import { addEvent } from "../history/recordSkuEvent.js";

export function newProduct(d, p) {
  assert(p.name.trim(), "Nhập tên sản phẩm.");
  assert(catNames[p.cat], "Chọn danh mục.");
  assert(
    d.settings.groups[p.cat].rows.some((r) => r.code === p.group),
    "Chọn nhóm giá cha hợp lệ.",
  );
  assert(materials.includes(p.material), "Chọn chất liệu.");
  assert(p.pattern.trim(), "Chọn mẫu.");
  const id = uid();
  const item = {
    ...p,
    id,
    source: "Giả lập",
    sourceUrl: "",
    at: when(),
    photoCount: 0,
  };
  d.products.push(item);
  return item;
}

export function receive(d, id, qty, op, print = false) {
  assert(pos(qty), "Số lượng phải là số nguyên dương.");
  if (d.operations.includes(op)) return false;
  const s = S(id, d);
  assert(s, "SKU không tồn tại.");
  const ref = s.anchor;
  assert(
    ref && pos(ref.cost) && pos(ref.silver),
    "SKU chưa có giá nhập hợp lệ.",
  );
  const converted = convert(ref.cost, d.settings.base, ref.silver),
    before = s.stock;
  assert(Number.isSafeInteger(before + qty), "Số tồn vượt giới hạn.");
  s.stock += qty;
  d.operations.push(op);
  d.receipts.push({
    id: op,
    skuId: id,
    at: when(),
    quantity: qty,
    cost: ref.cost,
    silver: ref.silver,
    supplier: s.supplier,
    base: d.settings.base,
    converted,
    before,
    after: s.stock,
    type: "Nhập bổ sung",
  });
  if (print) s.printed += qty;
  addEvent(d, s, "stock", "Nhập thêm kho", {
    "Số lượng": "+" + qty,
    "Tồn kho": before + " → " + s.stock,
    "Giá nhập thực tế": vnd(ref.cost),
    "Mốc bạc": vnd(ref.silver),
    NCC: s.supplier,
    "Giá nhập gốc": vnd(s.cost),
    ...(print
      ? {
          "In tem": "Giả lập " + qty + " tem",
        }
      : {}),
  });
  return true;
}

export function decrease(d, id, qty) {
  const s = S(id, d);
  assert(
    pos(qty) && qty <= s.stock,
    "Số lượng giảm vượt tồn kho hoặc không hợp lệ.",
  );
  const before = s.stock;
  s.stock -= qty;
  addEvent(d, s, "stock", "Giảm tồn thử nghiệm", {
    "Số lượng": "−" + qty,
    "Tồn kho": before + " → " + s.stock,
  });
}
