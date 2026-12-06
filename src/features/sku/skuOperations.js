import {
  assert,
  pos,
  amount,
  nonneg,
  uid,
  when,
  vnd,
  clone,
} from "../../utils/format.js";
import { supplierList } from "../../data/defaultSettings.js";
import { convert, groupFor, price } from "../pricing/engine.js";
import { addEvent } from "../history/recordSkuEvent.js";
import { S } from "../../services/catalog.js";
import { summary } from "../pricing/priceSnapshot.js";

export function validateSkuFields(x) {
  assert(supplierList.includes(x.supplier), "Chọn nhà cung cấp.");
  assert(
    pos(x.actual) && amount(x.actual) && pos(x.silver) && amount(x.silver),
    "Giá nhập và mốc bạc phải là số nguyên dương.",
  );
  assert(nonneg(x.stock), "Tồn kho phải là số nguyên không âm.");
  assert(amount(x.xi) && amount(x.labor), "Tiền xi/công không hợp lệ.");
  assert(
    !x.manual || (pos(x.manualPrice) && amount(x.manualPrice)),
    "Giá bán thủ công phải là số nguyên dương.",
  );
  if (x.weight !== "")
    assert(
      Number.isFinite(Number(x.weight)) && Number(x.weight) >= 0,
      "Trọng lượng không hợp lệ.",
    );
}

export function proposedCode(d, p, g) {
  const m =
    p.material === "Xi Kim" ? "K" : p.material === "Xi Vàng" ? "V" : "B";
  const stub =
    p.name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/gi, "D")
      .split(/\s+/)
      .filter(
        (x) =>
          /^[a-z]/i.test(x) && !["XV", "XK", "B"].includes(x.toUpperCase()),
      )
      .map((x) => x[0].toUpperCase())
      .join("")
      .slice(0, 8) || "TEST";
  const stem = m + (g.parent || p.group) + "-" + stub;
  let i = 1;
  while (
    d.skus.some(
      (s) =>
        s.code.toUpperCase() === (stem + i + (g.child || "")).toUpperCase(),
    )
  )
    i++;
  return stem + i + (g.child || "");
}

export function newSku(d, p, x) {
  validateSkuFields(x);
  const cost = convert(x.actual, d.settings.base, x.silver),
    g = groupFor(d.settings, p.cat, cost);
  const code = (
    x.autoCode ? proposedCode(d, p, g) : x.code.trim()
  ).toUpperCase();
  assert(
    code && !d.skus.some((s) => s.code.toUpperCase() === code),
    "Mã SKU trống hoặc đã tồn tại.",
  );
  const id = uid(),
    at = when(),
    ref = {
      id: uid(),
      cost: x.actual,
      silver: x.silver,
      supplier: x.supplier,
      at,
    };
  const barcode = String(
    Math.max(20000000, ...d.skus.map((s) => Number(s.barcode) || 0)) + 1,
  );
  const s = {
    id,
    productId: p.id,
    code,
    barcode,
    supplier: x.supplier,
    sizeType: x.sizeType,
    size: x.size,
    weight: x.weight,
    cost,
    initialCost: cost,
    initialBase: d.settings.base,
    initialAnchor: {
      cost: x.actual,
      silver: x.silver,
    },
    anchor: {
      cost: x.actual,
      silver: x.silver,
    },
    refs: [ref],
    stockRefId: ref.id,
    exceptionRef: {},
    stock: x.stock,
    xi: x.xi,
    labor: x.labor,
    exceptionEpoch: x.exception ? d.settings.epoch : null,
    manual: x.manual,
    manualPrice: x.manualPrice,
    images: x.images || [],
    printed: 0,
    observed: null,
    testId: "",
    at,
  };
  const r = price(s, d.settings, p.cat);
  assert(!r.error, r.error);
  d.skus.push(s);
  addEvent(
    d,
    s,
    "create",
    "Tạo SKU",
    {
      "Giá nhập gốc": vnd(cost),
      "Giá nhập thực tế": vnd(x.actual),
      "Mốc bạc": vnd(x.silver),
      "Nhóm tính": g.full || "—",
      NCC: x.supplier,
      "Tồn ban đầu": x.stock,
    },
    at,
  );
  if (x.stock)
    d.receipts.push({
      id: uid(),
      skuId: id,
      at,
      quantity: x.stock,
      cost: x.actual,
      silver: x.silver,
      supplier: x.supplier,
      base: d.settings.base,
      converted: cost,
      before: 0,
      after: x.stock,
      type: "Khởi tạo",
    });
  return s;
}

export function updatePurchasePrice(d, s, cost, silver) {
  assert(
    pos(cost) && amount(cost) && pos(silver) && amount(silver),
    "Giá nhập và mốc bạc phải là số nguyên dương.",
  );
  const next = convert(cost, d.settings.base, silver),
    old = clone(s.anchor),
    oldBase = s.cost;
  const changed = old.cost !== cost || old.silver !== silver;
  if (changed) {
    const ref = {
      id: uid(),
      cost,
      silver,
      supplier: s.supplier,
      at: when(),
    };
    s.refs.push(ref);
    s.stockRefId = ref.id;
    s.anchor = {
      cost,
      silver,
    };
    s.cost = next;
    addEvent(d, s, "reference", "Cập nhật giá nhập", {
      "Giá nhập": vnd(old.cost) + " → " + vnd(cost),
      "Giá bạc của giá nhập": vnd(old.silver) + " → " + vnd(silver),
      "Giá nhập gốc": vnd(oldBase) + " → " + vnd(next),
      "Tồn kho": s.stock,
    });
  }
  return changed;
}

export function editSku(d, id, x) {
  const s = S(id, d);
  assert(s, "SKU không tồn tại.");
  const before = summary(s, d),
    stockBefore = s.stock;
  assert(nonneg(x.stock), "Tồn kho phải là số nguyên không âm.");
  assert(
    x.code.trim() &&
      !d.skus.some(
        (t) =>
          t.id !== id && t.code.toUpperCase() === x.code.trim().toUpperCase(),
      ),
    "Mã SKU trống hoặc trùng.",
  );
  assert(amount(x.xi) && amount(x.labor), "Tiền xi/công không hợp lệ.");
  assert(
    !x.manual || (pos(x.manualPrice) && amount(x.manualPrice)),
    "Giá bán thủ công không hợp lệ.",
  );
  if (x.weight !== "")
    assert(
      Number.isFinite(Number(x.weight)) && Number(x.weight) >= 0,
      "Trọng lượng không hợp lệ.",
    );
  s.code = x.code.trim().toUpperCase();
  s.sizeType = x.sizeType;
  s.size = x.size;
  s.weight = x.weight;
  s.xi = x.xi;
  s.labor = x.labor;
  s.manual = x.manual;
  s.manualPrice = x.manualPrice;
  s.images = x.images || [];
  updatePurchasePrice(d, s, x.actual, x.silver);
  s.stock = x.stock;
  if (stockBefore !== s.stock)
    addEvent(d, s, "stock", "Điều chỉnh tồn trực tiếp (thử nghiệm)", {
      "Tồn kho": stockBefore + " → " + s.stock,
      "Chênh lệch": s.stock - stockBefore,
      "Ghi chú": "Điều chỉnh thử nghiệm, không phải lô nhập hàng",
    });
  s.exceptionRef = {};
  s.exceptionEpoch =
    x.exception &&
    !(d.settings.protect && s.cost < d.settings.threshold) &&
    d.settings.current !== d.settings.base
      ? d.settings.epoch
      : null;
  const after = summary(s, d);
  assert(!after.error, after.error);
  addEvent(d, s, "edit", "Cập nhật SKU", {
    "Giá gốc": vnd(before.cost) + " → " + vnd(after.cost),
    "Giá bán tự động": vnd(before.auto) + " → " + vnd(after.auto),
    "Giá áp dụng": vnd(before.final) + " → " + vnd(after.final),
    "Ngoại lệ":
      (before.exception ? "Bật" : "Tắt") +
      " → " +
      (after.exception ? "Bật" : "Tắt"),
    "Nhóm tính": before.group + " → " + after.group,
    "Tồn kho": stockBefore + " → " + s.stock,
  });
  return s;
}
