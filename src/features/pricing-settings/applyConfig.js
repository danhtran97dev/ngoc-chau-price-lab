import { db, persist } from "../../services/storage.js";
import { validateSettings, convert } from "../pricing/engine.js";
import { clone, assert, when, uid, vnd, money } from "../../utils/format.js";
import { S, P } from "../../services/catalog.js";
import { summary } from "../pricing/priceSnapshot.js";
import { addEvent } from "../history/recordSkuEvent.js";

export function planConfig(next, d = db) {
  validateSettings(next);
  const draft = clone(d);
  const old = d.settings,
    baseChange = old.base !== next.base,
    currentChange = old.current !== next.current;
  draft.settings = clone(next);
  draft.settings.epoch = old.epoch + (currentChange ? 1 : 0);
  draft.settings.version = old.version + 1;
  const rows = d.skus.map((s) => {
    const n = S(s.id, draft);
    let err = "";
    if (baseChange) {
      try {
        n.cost = convert(n.anchor.cost, next.base, n.anchor.silver);
      } catch (e) {
        err = e.message;
      }
    }
    if (currentChange) {
      n.exceptionEpoch = null;
      n.exceptionRef = {};
    }
    let before = summary(s, d),
      after;
    try {
      after = summary(n, draft);
    } catch (e) {
      err = e.message;
      after = {
        ...before,
        error: err,
      };
    }
    return {
      id: s.id,
      code: s.code,
      name: P(s.productId, d).name,
      before,
      after,
      err,
    };
  });
  return {
    draft,
    rows,
    baseChange,
    currentChange,
    blocking: rows.filter((r) => r.err || r.after.error),
  };
}

export function applyConfig(next, label) {
  const plan = planConfig(next);
  assert(
    !plan.blocking.length,
    "Có SKU không thể tính giá hoặc quy đổi; chưa áp dụng.",
  );
  const old = db.settings,
    now = when();
  const d = plan.draft;
  d.configHistory.push({
    id: uid(),
    at: now,
    label,
    before: clone(old),
    after: clone(d.settings),
    affected: plan.rows,
  });
  plan.rows.forEach((r) => {
    const changed = JSON.stringify(r.before) !== JSON.stringify(r.after);
    if (changed || plan.baseChange || plan.currentChange)
      addEvent(
        d,
        S(r.id, d),
        "price",
        label,
        {
          "Giá gốc": vnd(r.before.cost) + " → " + vnd(r.after.cost),
          "Giá bán tự động": vnd(r.before.auto) + " → " + vnd(r.after.auto),
          "Giá áp dụng": vnd(r.before.final) + " → " + vnd(r.after.final),
          Nhóm: r.before.group + " → " + r.after.group,
          "Ngoại lệ":
            (r.before.exception ? "Bật" : "Tắt") +
            " → " +
            (r.after.exception ? "Bật" : "Tắt"),
          "Mốc bạc": money(old.current) + " → " + money(d.settings.current),
          "Mốc bạc gốc": money(old.base) + " → " + money(d.settings.base),
          "Phiên bản": d.settings.version,
        },
        now,
      );
  });
  persist(d);
  return plan;
}
