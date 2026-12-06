// Public domain entry point for existing consumers and regression tests.
export { P, S, SS } from "./catalog.js";
export {
  result,
  summary,
  previousSale,
} from "../features/pricing/priceSnapshot.js";
export { addEvent } from "../features/history/recordSkuEvent.js";
export {
  planConfig,
  applyConfig,
} from "../features/pricing-settings/applyConfig.js";
export {
  newProduct,
  receive,
  decrease,
} from "../features/inventory/inventoryOperations.js";
export {
  validateSkuFields,
  proposedCode,
  newSku,
  updatePurchasePrice,
  editSku,
} from "../features/sku/skuOperations.js";
export { validateImport } from "../features/data/validateSnapshot.js";
