import { ActionButton } from "@/components/ActionButton";
import { DataTable } from "@/components/DataTable";
import { date, vnd } from "@/utils/format.js";
import { openModal, closeModal } from "@/components/Modal/dialogStore.js";

export function openConfigDetails(entry) {
  openModal(
    "Chi tiết thay đổi cấu hình",
    <>
      <h3>{entry.label}</h3>
      <small>
        {date(entry.at)} · Phiên bản {entry.after.version}
      </small>
      <DataTable
        headings={["SKU", "Giá gốc", "Giá áp dụng", "Nhóm"]}
        rows={entry.affected.map((row) => [
          row.code,
          vnd(row.before.cost) + " → " + vnd(row.after.cost),
          vnd(row.before.final) + " → " + vnd(row.after.final),
          String(row.before.group ?? "") +
            " → " +
            String(row.after.group ?? ""),
        ])}
      />
    </>,
    <ActionButton
      label="Đóng"
      action="close-modal"
      options={{ onClick: closeModal }}
    />,
  );
}
