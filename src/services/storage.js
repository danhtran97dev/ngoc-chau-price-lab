import { makeSeed } from "../data/seed.js";
import { assert, clone } from "../utils/format.js";

export const KEY = 'ngocchau.dinhgia.react.v090';

export let storageOK = true,
  sessionDirty = false;

export let db;

try {
  const raw = localStorage.getItem(KEY);
  db = raw ? JSON.parse(raw) : makeSeed();
  assert(db.schema === 8, 'Phiên bản không hợp lệ');
  if (!raw) localStorage.setItem(KEY, JSON.stringify(db));
} catch (e) {
  storageOK = false;
  db = makeSeed();
}

export function persist(d) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
    storageOK = true;
    sessionDirty = false;
  } catch (e) {
    storageOK = false;
    sessionDirty = true;
  }
  db = d;
  return d;
}

export function commit(fn) {
  const d = clone(db);
  const r = fn(d);
  persist(d);
  return r;
}

