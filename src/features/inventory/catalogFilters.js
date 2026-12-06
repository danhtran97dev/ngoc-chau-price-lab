const defaults = { q: "", cat: "", mat: "", stock: "" };

export let inventoryFilters = defaults;
export function setInventoryFilters(next) {
  inventoryFilters = next;
}
export function resetInventoryFilters() {
  inventoryFilters = defaults;
}
