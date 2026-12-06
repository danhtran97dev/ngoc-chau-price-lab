import { db } from "@/services/storage.js";

export function exportSnapshot() {
  const blob = new Blob([JSON.stringify(db, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Ngọc Châu - Dữ liệu thử nghiệm v0.9.0.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
