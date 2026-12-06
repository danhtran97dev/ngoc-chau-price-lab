import { clone, num, amount, assert, money } from "@/utils/format.js";
import { validateGroups } from "@/features/pricing/engine.js";

export function createGroupDraft(groups) {
  const draft = { groups: clone(groups), last: {}, cascades: {}, raw: {} };
  for (const [cat, cfg] of Object.entries(draft.groups)) {
    draft.last[cat] = cfg.rows.map((row) => row.end);
    for (const row of cfg.rows)
      draft.last[cat + "-" + row.code] = row.children.map((child) => child.end);
  }
  return draft;
}

export const groupLabel = (value) =>
  Number.isFinite(value) ? money(value) : String(value ?? "");

export function changeGroup(draft, cat, field) {
  const cfg = draft.groups[cat];
  if (field.id === "useChildren") {
    cfg.useChildren = field.checked;
    for (const row of cfg.rows) {
      row.children = field.checked
        ? row.children.length
          ? row.children
          : [{ code: "A", end: row.end }]
        : [];
      draft.last[cat + "-" + row.code] = row.children.map((child) => child.end);
    }
    draft.raw = {};
    return;
  }
  if (field.dataset.cascade) {
    draft.cascades[field.dataset.cascade] = field.checked;
    return;
  }
  const value = num(field.value);
  const valid = Number.isFinite(value);
  const next = valid ? value : field.value;
  if (field.hasAttribute("data-gr-start")) {
    cfg.start = next;
    draft.raw[cat + "-start"] = field.value;
    return;
  }
  const child = field.dataset.childEnd;
  if (child === undefined && field.dataset.grEnd === undefined) return;
  const [index, innerIndex] = child
    ? child.split("-").map(Number)
    : [Number(field.dataset.grEnd)];
  const row = cfg.rows[index];
  const key = child ? cat + "-" + row.code : cat;
  const rows = child ? row.children : cfg.rows;
  const target = child ? innerIndex : index;
  draft.raw[key + "-" + target] = field.value;
  rows[target].end = next;
  const old = draft.last[key][target];
  if (valid) {
    const delta = Number.isFinite(old) ? value - old : 0;
    draft.last[key][target] = value;
    if (draft.cascades[key]) {
      for (let j = target + 1; j < rows.length - 1; j++) {
        if (!Number.isFinite(rows[j].end)) continue;
        rows[j].end += delta;
        draft.last[key][j] = rows[j].end;
        delete draft.raw[key + "-" + j];
      }
    }
  }
  if (!child) {
    for (const parent of cfg.rows) {
      if (!parent.children.length) continue;
      parent.children.at(-1).end = parent.end;
      draft.last[cat + "-" + parent.code][parent.children.length - 1] =
        parent.end;
    }
  }
}

export function editChild(draft, cat, index, removeIndex) {
  const cfg = draft.groups[cat];
  const row = cfg.rows[index];
  const children = row.children;
  if (removeIndex !== undefined) {
    assert(children.length > 1, "Phải có nhóm con.");
    children.splice(removeIndex, 1);
    children.at(-1).end = row.end;
  } else {
    const from =
      children.length > 1
        ? children.at(-2).end
        : index
          ? cfg.rows[index - 1].end
          : cfg.start;
    assert(
      amount(from) && amount(row.end) && row.end - from >= 2,
      "Không đủ khoảng để chia nhóm.",
    );
    let j = 0;
    while (children.some((child) => child.code === String.fromCharCode(65 + j)))
      j++;
    assert(j < 26, "Giới hạn 26 mã nhóm con.");
    children.at(-1).end = Math.floor((from + row.end) / 2);
    children.push({ code: String.fromCharCode(65 + j), end: row.end });
  }
  draft.last[cat + "-" + row.code] = children.map((child) => child.end);
  draft.raw = {};
}

export function groupDiagnostics(groups, cfg) {
  const rowErrors = {};
  const childErrors = {};
  const codes = [];
  let from = cfg.start;
  const valid = (value) => typeof value === "number" && amount(value);
  for (const [i, row] of cfg.rows.entries()) {
    const errors = [];
    if (!valid(from) || !valid(row.end) || row.end <= from)
      errors.push("Đến phải lớn hơn Từ (" + groupLabel(from) + ").");
    let childFrom = from;
    const invalidChildren = [];
    if (cfg.useChildren)
      row.children.forEach((child, j) => {
        if (
          !valid(childFrom) ||
          !valid(child.end) ||
          child.end <= childFrom ||
          !valid(row.end) ||
          child.end > row.end
        ) {
          childErrors[i + "-" + j] =
            "Khoảng không hợp lệ: Từ " +
            groupLabel(childFrom) +
            ", Đến " +
            groupLabel(child.end) +
            ".";
          invalidChildren.push(row.code + child.code);
          codes.push(row.code + child.code);
        }
        childFrom = child.end;
      });
    if (invalidChildren.length)
      errors.push("Nhóm con lỗi: " + invalidChildren.join(", "));
    if (errors.length) codes.push(row.code);
    rowErrors[i] = errors.join(" ");
    from = row.end;
  }
  let error = "";
  try {
    Object.values(groups).forEach(validateGroups);
  } catch (invalid) {
    error =
      invalid.message +
      (codes.length ? " · " + [...new Set(codes)].join(", ") : "");
  }
  return { error, rowErrors, childErrors, invalidStart: !valid(cfg.start) };
}
