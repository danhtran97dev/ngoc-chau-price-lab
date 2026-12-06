const defaults = {
  q: "",
  cat: "",
  sub: "",
  mat: "",
  pattern: "",
  supplier: "",
  stock: "",
  view: "table",
  page: 1,
};

export let productFilters = defaults;
export function setProductFilters(next) {
  productFilters = next;
}
export function resetProductFilters() {
  productFilters = defaults;
}
