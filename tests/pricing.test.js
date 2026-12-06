import test from "node:test";
import assert from "node:assert/strict";
import { makeSeed } from "../src/data/seed.js";
import { defaultSettings } from "../src/data/defaultSettings.js";
import {
  convert,
  groupFor,
  price,
  findRange,
  roundValue,
  validateGroups,
  validateRange,
  validateSettings,
} from "../src/features/pricing/engine.js";
import {
  newProduct,
  newSku,
  editSku,
  receive,
  decrease,
  planConfig,
  previousSale,
  result,
  validateImport,
} from "../src/services/domain.js";
import {
  db,
  KEY,
  storageOK,
  sessionDirty,
  commit,
} from "../src/services/storage.js";
import { mockApi } from "../src/services/mockApi.js";
import * as baseline from "./fixtures/baseline-v085.js";
const fresh = () => makeSeed(),
  cp = (x) => structuredClone(x);
const fields = (s) => ({
  ...s,
  actual: s.anchor.cost,
  silver: s.anchor.silver,
  exception: false,
});
test("Seed: 24/38/23/15/28/46, dữ liệu và cấu hình như baseline", () => {
  const d = fresh(),
    old = baseline.makeSeed();
  assert.equal(d.products.length, 24);
  assert.equal(d.skus.length, 38);
  assert.equal(d.skus.filter((s) => s.observed).length, 23);
  assert.equal(d.skus.filter((s) => !s.observed).length, 15);
  assert.equal(new Set(d.skus.map((s) => s.supplier)).size, 4);
  assert.equal(
    Object.values(d.settings.groups).flatMap((g) => g.rows).length,
    28,
  );
  assert.equal(
    Object.values(d.settings.groups)
      .flatMap((g) => g.rows)
      .flatMap((r) => r.children).length,
    46,
  );
  assert.equal(
    d.skus.reduce((n, s) => n + s.stock, 0),
    105,
  );
  validateImport(d);
  assert.deepEqual(d.products, old.products);
  assert.deepEqual(d.skus, old.skus);
  assert.deepEqual(d.receipts, old.receipts);
  assert.deepEqual(d.settings, old.settings);
});
test("Engine: đối chiếu 1.824 tổ hợp SKU/mốc/tỷ lệ/ngoại lệ/thủ công với baseline", () => {
  const d = fresh();
  let n = 0;
  for (const s of d.skus)
    for (const current of [180000, 220000, 250000])
      for (const pct of [0, 4, 5, 10])
        for (const exceptionEpoch of [null, 1])
          for (const manual of [false, true]) {
            const cfg = { ...d.settings, current, pct },
              input = {
                ...s,
                exceptionEpoch,
                manual,
                manualPrice: manual ? 123456 : null,
              },
              cat = d.products.find((p) => p.id === s.productId).cat;
            assert.deepEqual(
              price(input, cfg, cat),
              baseline.price(input, cfg, cat),
            );
            n++;
          }
  assert.equal(n, 1824);
});
test("Quy đổi, biên nhóm ưu tiên Đến, bậc cộng liên tục", () => {
  assert.equal(convert(224000, 220000, 180000), 273778);
  const st = defaultSettings();
  assert.equal(groupFor(st, "N", 150000).parent, "N1");
  assert.equal(groupFor(st, "N", 150001).parent, "N2");
  assert.equal(findRange(st.bands, 300000).rate, 90);
});
test("Cưỡng chế, ngoại lệ, lịch sử gần nhất, quy đổi dự phòng và hai bộ làm tròn", () => {
  const st = defaultSettings(),
    s = {
      cost: 99999,
      refs: [],
      xi: 0,
      labor: 0,
      exceptionEpoch: 1,
      manual: false,
    };
  let r = price(s, st, "N");
  assert.equal(r.forced, true);
  assert.equal(r.exception, false);
  assert.equal(r.roundSet, "A");
  s.cost = 100000;
  r = price(s, st, "N");
  assert.equal(r.forced, false);
  assert.equal(r.exception, true);
  assert.equal(r.source, 81818);
  s.refs = [
    { silver: 180000, cost: 85000 },
    { silver: 180000, cost: 90000 },
  ];
  r = price(s, st, "N");
  assert.equal(r.source, 90000);
  assert.equal(r.effective, 0);
  s.exceptionEpoch = null;
  r = price(s, st, "N");
  assert.equal(r.roundSet, "B");
  assert.equal(r.effective, -5);
});
test("Các hướng làm tròn", () => {
  const r = { mode: "10000", dir: "nearest", from: 0, end: 100000 };
  assert.equal(roundValue(35000, r), 40000);
  assert.equal(roundValue(35000, { ...r, dir: "down" }), 30000);
  assert.equal(roundValue(35000, { ...r, dir: "up" }), 40000);
  assert.equal(roundValue(35001, { ...r, mode: "none" }), 35001);
});
test("Sửa SKU, lịch sử giá nhập, tồn trực tiếp, giá cũ và mã không đổi", () => {
  const d = fresh(),
    s = d.skus[0],
    old = result(s, d).final,
    receipts = d.receipts.length,
    barcode = s.barcode,
    code = s.code;
  editSku(d, s.id, {
    ...fields(s),
    actual: 180000,
    silver: 180000,
    exception: true,
    stock: 4,
  });
  assert.equal(s.cost, 220000);
  assert.equal(s.refs.length, 2);
  assert.equal(s.stock, 4);
  assert.equal(d.receipts.length, receipts);
  assert.equal(s.code, code);
  assert.equal(s.barcode, barcode);
  assert.equal(result(s, d).final, 350000);
  assert.equal(previousSale(s, result(s, d), d).value, old);
  assert.ok(
    d.events.some(
      (e) =>
        e.skuId === s.id && e.type === "stock" && e.text.includes("trực tiếp"),
    ),
  );
});
test("Tạo cha / SKU, nhập thêm chống trùng operation, giảm tồn", () => {
  const d = fresh(),
    p = newProduct(d, {
      name: "Test QA",
      cat: "N",
      group: "N2",
      material: "Xi Vàng",
      pattern: "Xoàn",
      sub: "Nhẫn nữ",
      images: [],
    });
  const s = newSku(d, p, {
    autoCode: true,
    code: "",
    actual: 175000,
    silver: 220000,
    stock: 1,
    supplier: "NCC01",
    sizeType: "Ni",
    size: "",
    weight: "",
    xi: 0,
    labor: 0,
    manual: false,
    manualPrice: null,
    exception: false,
  });
  assert.equal(d.products.length, 25);
  assert.equal(d.skus.length, 39);
  const n = d.receipts.length;
  assert.equal(receive(d, s.id, 3, "op-qa", true), true);
  assert.equal(receive(d, s.id, 3, "op-qa", true), false);
  assert.equal(s.stock, 4);
  assert.equal(s.printed, 3);
  assert.equal(d.receipts.length, n + 1);
  assert.throws(() => decrease(d, s.id, 5));
  decrease(d, s.id, 1);
  assert.equal(s.stock, 3);
});
test("Đổi tỷ lệ giữ ngoại lệ; đổi mốc xóa ngoại lệ; giữ giá thủ công", () => {
  const d = fresh(),
    s = d.skus[0];
  s.exceptionEpoch = 1;
  s.manual = true;
  s.manualPrice = 777777;
  let cfg = cp(d.settings);
  cfg.pct = 7;
  let plan = planConfig(cfg, d);
  assert.equal(plan.draft.skus[0].exceptionEpoch, 1);
  assert.equal(plan.rows[0].after.final, 777777);
  cfg = cp(plan.draft.settings);
  cfg.current = 200000;
  plan = planConfig(cfg, plan.draft);
  assert.equal(plan.draft.skus[0].exceptionEpoch, null);
  assert.equal(plan.rows[0].after.final, 777777);
});
test("Đổi bạc gốc nhiều lần từ anchor, không drift, không đổi mã/barcode/lịch sử", () => {
  let d = fresh();
  const initial = cp(d.skus);
  for (const base of [180000, 250000, 190000, 220000]) {
    const cfg = cp(d.settings);
    cfg.base = base;
    const p = planConfig(cfg, d);
    assert.equal(p.blocking.length, 0);
    d = p.draft;
    d.skus.forEach((s, i) => {
      assert.equal(s.cost, convert(s.anchor.cost, base, s.anchor.silver));
      assert.deepEqual(s.anchor, initial[i].anchor);
      assert.equal(s.code, initial[i].code);
      assert.equal(s.barcode, initial[i].barcode);
      assert.deepEqual(s.refs, initial[i].refs);
    });
  }
  assert.deepEqual(
    d.skus.map((s) => s.cost),
    initial.map((s) => s.cost),
  );
});
test("Khoảng lỗi được chặn, mặc định hợp lệ", () => {
  const s = defaultSettings();
  validateSettings(s);
  const g = cp(s.groups.N);
  g.rows[0].end = g.start;
  assert.throws(() => validateGroups(g));
  const b = cp(s.bands);
  b.rows[1].end = b.rows[0].end;
  assert.throws(() => validateRange(b, "bands"));
});
test("Giá cũ: tham khảo CMS hoặc chưa có lịch sử", () => {
  const d = fresh();
  assert.equal(
    previousSale(d.skus[0], result(d.skus[0], d), d).value,
    d.skus[0].observed.sale,
  );
  const s = d.skus.find((x) => !x.observed);
  assert.equal(previousSale(s, result(s, d), d).value, null);
});
test("JSON round trip, từ chối sai cấu trúc, rollback, fallback LocalStorage và API async", async () => {
  assert.equal(KEY, "ngocchau.dinhgia.react.v090");
  const d = fresh();
  await mockApi.importSnapshot(JSON.parse(JSON.stringify(d)));
  assert.equal((await mockApi.getProducts()).length, 24);
  assert.throws(() => validateImport({}));
  assert.equal(storageOK, false);
  assert.equal(sessionDirty, true);
  const n = db.skus.length;
  assert.throws(() =>
    commit((draft) => {
      draft.skus.pop();
      throw Error("invalid");
    }),
  );
  assert.equal(db.skus.length, n);
  const next = cp(db.settings);
  next.pct = 8;
  await mockApi.applyPricingSettings(next, "Test");
  assert.equal(db.configHistory.length, 1);
  assert.equal(db.settings.pct, 8);
});
