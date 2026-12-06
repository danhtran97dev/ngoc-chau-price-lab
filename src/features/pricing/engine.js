import { amount, assert, nonneg, num, pos } from "../../utils/format.js";

export function ranges(cfg) {
  return cfg.rows.map((r, i) => ({
    ...r,
    from: i ? cfg.rows[i - 1].end : cfg.start,
    end: r.end === null ? Infinity : r.end,
  }));
}

export function findRange(cfg, x, upper = false) {
  return ranges(cfg).find((r, i, a) =>
    upper
      ? x <= r.end && (i === 0 ? x >= r.from : x > r.from)
      : x >= r.from && (x < r.end || (i === a.length - 1 && x === r.end)),
  );
}

export function convert(cost, base, source) {
  assert(
    pos(cost) && pos(base) && pos(source),
    "Giá và mốc bạc phải là số nguyên dương.",
  );
  const x = Math.round((cost * base) / source);
  assert(pos(x) && x <= 1000000000, "Giá quy đổi ngoài phạm vi thử nghiệm.");
  return x;
}

export function bandAt(settings, cost) {
  return findRange(settings.bands, cost);
}

export function groupFor(settings, cat, cost) {
  const band = bandAt(settings, cost);
  if (!band)
    return {
      error: "Giá nhập ngoài bảng bậc cộng",
    };
  const value = (cost * (100 + band.rate)) / 100;
  const cfg = settings.groups[cat];
  if (!cfg)
    return {
      value,
      error: "Chưa có cấu hình danh mục",
    };
  const p = findRange(cfg, value, true);
  if (!p)
    return {
      value,
      error: "Giá phân nhóm ngoài bảng nhóm giá",
    };
  const c = cfg.useChildren
    ? findRange(
        {
          start: p.from,
          rows: p.children,
        },
        value,
        true,
      )
    : null;
  return {
    value,
    parent: p.code,
    child: c?.code || "",
    full: p.code + (c?.code || ""),
    error: cfg.useChildren && !c ? "Không xác định được nhóm con" : "",
  };
}

export function marksOf(r) {
  if (r.mode === "none")
    return {
      step: 0,
      offsets: [],
    };
  const step = r.mode === "custom" ? r.cycle : Number(r.mode);
  assert(pos(step), "Chu kỳ phải là số nguyên dương.");
  let offsets = [0];
  if (r.mode === "custom") {
    const a = String(r.marks)
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    assert(
      a.length &&
        a.length <= 100 &&
        a.every((x) => /^\d+(?:\.\d{3})*$/.test(x)),
      "Nhập 1–100 mốc nguyên, cách nhau bằng dấu phẩy.",
    );
    offsets = a.map(num);
    assert(
      offsets.every((x) => nonneg(x) && x <= step),
      "Mốc phải nằm trong chu kỳ.",
    );
    offsets = [...new Set(offsets.map((x) => (x === step ? 0 : x)))].sort(
      (a, b) => a - b,
    );
  }
  return {
    step,
    offsets,
  };
}

export function previewMarks(r) {
  const { step, offsets } = marksOf(r);
  if (!step)
    return {
      count: 0,
      first: [],
      last: [],
    };
  const seq = offsets
    .map((o) => {
      const a = Math.max(0, Math.ceil((r.from - o) / step)),
        b = Math.floor((r.end - o) / step);
      return {
        first: a * step + o,
        last: b * step + o,
        count: Math.max(0, b - a + 1),
      };
    })
    .filter((x) => x.count);
  const count = seq.reduce((s, x) => s + x.count, 0);
  const first = seq
    .flatMap((x) =>
      Array.from(
        {
          length: Math.min(10, x.count),
        },
        (_, i) => x.first + i * step,
      ),
    )
    .sort((a, b) => a - b)
    .slice(0, count <= 10 ? 10 : 5);
  const last =
    count > 10
      ? seq
          .flatMap((x) =>
            Array.from(
              {
                length: Math.min(5, x.count),
              },
              (_, i) => x.last - i * step,
            ),
          )
          .sort((a, b) => b - a)
          .slice(0, 5)
          .reverse()
      : [];
  return {
    count,
    first,
    last,
  };
}

export function roundValue(value, r) {
  if (r.mode === "none") return value;
  const { step, offsets } = marksOf(r);
  const k = Math.floor(value / step);
  const candidates = [k - 1, k, k + 1]
    .flatMap((i) => offsets.map((o) => i * step + o))
    .filter((n) => n >= r.from && n <= r.end && n >= 0)
    .sort((a, b) => a - b);
  assert(candidates.length, "Không có mốc trong giai đoạn.");
  const result =
    r.dir === "up"
      ? candidates.find((n) => n >= value)
      : r.dir === "down"
        ? candidates.filter((n) => n <= value).at(-1)
        : candidates.reduce((a, b) =>
            Math.abs(b - value) <= Math.abs(a - value) ? b : a,
          );
  assert(result != null, "Không có mốc phù hợp hướng làm tròn.");
  return result;
}

export function latestReference(s, silver) {
  return s.refs.filter((r) => r.silver === silver).at(-1) || null;
}

export function price(s, settings, cat) {
  const g = groupFor(settings, cat, s.cost);
  const forced = settings.protect && s.cost < settings.threshold;
  const exception =
    !forced &&
    settings.current !== settings.base &&
    s.exceptionEpoch === settings.epoch;
  const effective =
    forced || exception
      ? 0
      : Math.sign(settings.current - settings.base) * settings.pct;
  let ref = null,
    source = s.cost,
    referenceKind = "Giá nhập gốc";
  if (exception) {
    ref = latestReference(s, settings.current);
    source = ref ? ref.cost : convert(s.cost, settings.current, settings.base);
    referenceKind = ref ? "Giá nhập trong lịch sử" : "Giá quy đổi dự phòng";
  }
  const current = forced
    ? null
    : convert(s.cost, settings.current, settings.base);
  const out = {
    group: g,
    forced,
    exception,
    effective,
    ref,
    source,
    current,
    referenceKind,
    roundSet: effective === 0 ? "A" : "B",
    manual: s.manual === true,
    final: s.manual ? s.manualPrice : NaN,
  };
  const band = bandAt(settings, source);
  if (!band)
    return {
      ...out,
      error: "Giá nhập ngoài bảng bậc cộng.",
    };
  const subtotal = (source * (100 + band.rate)) / 100,
    added = subtotal - source,
    adjusted = (source * (100 + band.rate) * (100 + effective)) / 10000,
    delta = adjusted - subtotal;
  const base = {
    ...out,
    band,
    subtotal,
    added,
    adjusted,
    delta,
  };
  const rule = findRange(
    effective === 0 ? settings.roundA : settings.roundB,
    adjusted,
  );
  if (!rule)
    return {
      ...base,
      error: "Tiền hàng ngoài phạm vi làm tròn.",
    };
  try {
    const rounded = roundValue(adjusted, rule),
      auto = Math.round(rounded + s.xi + s.labor);
    return {
      ...base,
      rule,
      rounded,
      auto,
      final: s.manual ? s.manualPrice : auto,
    };
  } catch (e) {
    return {
      ...base,
      error: e.message,
    };
  }
}

export function validateRange(cfg, type) {
  assert(nonneg(cfg.start) && cfg.rows.length, "Thiếu mốc Từ hoặc khoảng.");
  let last = cfg.start;
  cfg.rows.forEach((r, i) => {
    const infinite =
      type === "bands" && i === cfg.rows.length - 1 && r.end === null;
    assert(
      infinite || (amount(r.end) && r.end > last),
      `Dòng ${i + 1}: Đến phải lớn hơn Từ.`,
    );
    if (type === "bands")
      assert(
        nonneg(r.rate) && r.rate <= 1000,
        `Dòng ${i + 1}: tỷ lệ không hợp lệ.`,
      );
    if (type.startsWith("round") && r.mode !== "none") {
      assert(
        ["nearest", "up", "down"].includes(r.dir),
        "Hướng làm tròn không hợp lệ.",
      );
      assert(
        previewMarks({
          ...r,
          from: last,
        }).count > 0,
        `Dòng ${i + 1}: không có mốc làm tròn.`,
      );
    }
    last = r.end;
  });
  return true;
}

export function validateGroups(cfg) {
  assert(
    amount(cfg.start) && cfg.rows.length,
    "Mốc Từ hoặc danh sách nhóm không hợp lệ.",
  );
  let from = cfg.start;
  const codes = new Set();
  cfg.rows.forEach((r) => {
    assert(
      r.code.trim() && !codes.has(r.code),
      `Mã ${r.code} trống hoặc trùng.`,
    );
    codes.add(r.code);
    assert(amount(r.end) && r.end > from, `${r.code}: Đến phải lớn hơn Từ.`);
    if (cfg.useChildren) {
      assert(r.children.length, `${r.code}: thiếu nhóm con.`);
      let cf = from;
      const cc = new Set();
      r.children.forEach((c) => {
        assert(
          c.code.trim() && !cc.has(c.code),
          `${r.code}: mã nhóm con trống hoặc trùng.`,
        );
        cc.add(c.code);
        assert(
          amount(c.end) && c.end > cf && c.end <= r.end,
          `${r.code}${c.code}: khoảng không hợp lệ.`,
        );
        cf = c.end;
      });
      assert(cf === r.end, `${r.code}: mốc cuối không bằng mốc cha.`);
    } else
      assert(!r.children.length, `${r.code}: danh mục không dùng nhóm con.`);
    from = r.end;
  });
  return true;
}

export function validateSettings(s) {
  assert(
    pos(s.base) &&
      s.base <= 1000000000 &&
      pos(s.current) &&
      s.current <= 1000000000,
    "Mốc bạc phải là số nguyên dương.",
  );
  assert(nonneg(s.pct) && s.pct <= 100, "Tỷ lệ 0–100%.");
  assert(!s.protect || pos(s.threshold), "Ngưỡng phải là số nguyên dương.");
  validateRange(s.bands, "bands");
  validateRange(s.roundA, "roundA");
  validateRange(s.roundB, "roundB");
  Object.values(s.groups).forEach(validateGroups);
}
