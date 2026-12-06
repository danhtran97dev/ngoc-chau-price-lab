import { assert, amount, clone, when } from "@/utils/format.js";
import { convert, price } from "@/features/pricing/engine.js";

export function previewSku(x, p, settings, editing = false) {
  try {
    const copy = editing
      ? clone(x)
      : {
          ...x,
          cost: convert(x.actual, settings.base, x.silver),
          refs: [
            {
              id: "new",
              cost: x.actual,
              silver: x.silver,
            },
          ],
          exceptionRef: {},
          exceptionEpoch: x.exception ? settings.epoch : null,
        };
    if (editing) {
      copy.cost = convert(x.actual, settings.base, x.silver);
      if (copy.anchor.cost !== x.actual || copy.anchor.silver !== x.silver) {
        copy.refs.push({
          id: "draft",
          cost: x.actual,
          silver: x.silver,
          at: when(),
        });
        copy.anchor = {
          cost: x.actual,
          silver: x.silver,
        };
      }
      copy.exceptionRef = {};
      copy.exceptionEpoch = x.exception ? settings.epoch : null;
    }
    assert(amount(copy.xi) && amount(copy.labor), "Chi phí không hợp lệ.");
    return { sku: copy, result: price(copy, settings, p.cat) };
  } catch (error) {
    return { error: error.message };
  }
}
