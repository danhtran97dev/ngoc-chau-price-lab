import { db } from "../../services/storage.js";
import { price } from "./engine.js";
import { P } from "../../services/catalog.js";

export const result = (s, d = db) =>
  price(s, d.settings, P(s.productId, d).cat);

export function summary(s, d) {
  const p = P(s.productId, d),
    r = price(s, d.settings, p.cat);
  return {
    cost: s.cost,
    group: r.group.full || "—",
    forced: r.forced,
    exception: r.exception,
    auto: r.auto ?? null,
    final: Number.isFinite(r.final) ? r.final : null,
    error: r.error || "",
    source: r.source,
    round: r.roundSet,
  };
}

export function previousSale(s, r = result(s), d = db) {
  const current = r.error ? null : r.final;
  for (let i = d.events.length - 1; i >= 0; i--) {
    const e = d.events[i];
    if (e.skuId !== s.id || !["edit", "price"].includes(e.type)) continue;
    const raw = e.detail?.["Giá áp dụng"];
    if (typeof raw !== "string") continue;
    const parts = raw.split("→");
    if (parts.length !== 2) continue;
    const parse = (v) =>
      /^\s*[\d.]+\s*₫\s*$/.test(v) ? Number(v.replace(/[^0-9]/g, "")) : NaN;
    const before = parse(parts[0]),
      after = parse(parts[1]);
    if (
      !Number.isSafeInteger(before) ||
      !Number.isSafeInteger(after) ||
      before === after
    )
      continue;
    if (after !== current)
      return {
        value: null,
        label: "Chưa có lịch sử khớp giá hiện tại",
      };
    return {
      value: before,
      label: "Trước lần đổi giá gần nhất",
      at: e.at,
    };
  }
  if (Number.isSafeInteger(s.observed?.sale))
    return {
      value: s.observed.sale,
      label: "Tham khảo CMS",
    };
  return {
    value: null,
    label: "Chưa có lần đổi giá",
  };
}
