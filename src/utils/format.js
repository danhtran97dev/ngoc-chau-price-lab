export const clone = (x) => JSON.parse(JSON.stringify(x));

export function safeResourceUrl(value) {
  const url = String(value ?? "");
  const allowed =
    /^(?:#|\/|https:\/\/|data:image\/(?:png|jpeg|webp|gif);base64,)/i;
  return allowed.test(url) && !url.startsWith("//") ? url : undefined;
}

export const num = (x) =>
  typeof x === "number"
    ? x
    : String(x ?? "").trim() === ""
      ? NaN
      : Number(String(x).replace(/[.\s]/g, ""));

export const fmt = (x) =>
  Number.isFinite(x)
    ? x.toLocaleString("vi-VN", {
        maximumFractionDigits: 4,
      })
    : "—";

export const money = (x) =>
  Number.isFinite(x) ? Math.round(x).toLocaleString("vi-VN") : "—";

export const vnd = (x) => (Number.isFinite(x) ? money(x) + " ₫" : "—");

export const precise = (x) => (Number.isFinite(x) ? fmt(x) + " ₫" : "—");

export const pos = (x) => Number.isSafeInteger(x) && x > 0;

export const nonneg = (x) => Number.isSafeInteger(x) && x >= 0;

export const amount = (x) => nonneg(x) && x <= 1000000000;

export const when = () => new Date().toISOString();

export const date = (x) => new Date(x).toLocaleString("vi-VN");

export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  Date.now().toString(36) + Math.random().toString(36).slice(2);

export const lower = (x) => String(x ?? "").toLocaleLowerCase("vi-VN");

export const assert = (b, m) => {
  if (!b) throw Error(m);
};
