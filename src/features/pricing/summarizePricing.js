import { db } from "@/services/storage.js";
import { result } from "@/features/pricing/priceSnapshot.js";
export function statPrice() {
  const rows = db.skus.map((s) => result(s));
  return {
    forced: rows.filter((r) => r.forced).length,
    except: rows.filter((r) => r.exception).length,
    manual: rows.filter((r) => r.manual).length,
    errors: rows.filter((r) => r.error).length,
  };
}
