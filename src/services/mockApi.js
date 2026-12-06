import { db, commit, persist } from "./storage.js";
import { clone } from "../utils/format.js";
import { P, S } from "./catalog.js";
import {
  newProduct,
  receive,
  decrease,
} from "../features/inventory/inventoryOperations.js";
import { newSku, editSku } from "../features/sku/skuOperations.js";
import { applyConfig } from "../features/pricing-settings/applyConfig.js";
import { validateImport } from "../features/data/validateSnapshot.js";
import { makeSeed } from "../data/seed.js";

/** Async interface; transaction commits once, after all validations pass. */
export const mockApi = {
  async getSnapshot() {
    return clone(db);
  },
  async getProducts() {
    return clone(db.products);
  },
  async getProductById(id) {
    return clone(P(id) ?? null);
  },
  async getSkuById(id) {
    return clone(S(id) ?? null);
  },
  async getPricingSettings() {
    return clone(db.settings);
  },
  async getPriceHistory(id) {
    return clone(
      db.events.filter(
        (e) =>
          (!id || e.skuId === id) &&
          ["price", "reference", "edit"].includes(e.type),
      ),
    );
  },
  async transaction(work) {
    return commit(work);
  },
  async createProduct(data) {
    return commit((d) => newProduct(d, data));
  },
  async createSku(productId, data) {
    return commit((d) => newSku(d, P(productId, d), data));
  },
  async updateSku(id, data) {
    return commit((d) => editSku(d, id, data));
  },
  async updateStock(id, qty, operationId, print = false) {
    return commit((d) =>
      qty < 0 ? decrease(d, id, -qty) : receive(d, id, qty, operationId, print),
    );
  },
  async applyPricingSettings(next, label) {
    return applyConfig(next, label);
  },
  async importSnapshot(data) {
    validateImport(data);
    return persist(clone(data));
  },
  async reset() {
    return persist(makeSeed());
  },
};
