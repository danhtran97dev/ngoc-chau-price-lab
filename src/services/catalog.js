import { db } from "./storage.js";

export const P = (id, d = db) => d.products.find((p) => p.id === id);

export const S = (id, d = db) => d.skus.find((s) => s.id === id);

export const SS = (id, d = db) => d.skus.filter((s) => s.productId === id);
