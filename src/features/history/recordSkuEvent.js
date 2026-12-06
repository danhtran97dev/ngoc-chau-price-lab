import { when, uid } from "../../utils/format.js";

export const addEvent = (d, s, type, text, detail = {}, at = when()) =>
  d.events.push({
    id: uid(),
    skuId: s.id,
    at,
    type,
    text,
    detail,
  });
