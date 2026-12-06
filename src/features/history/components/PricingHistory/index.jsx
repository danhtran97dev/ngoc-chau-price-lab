import { PageHeading } from "@/components/PageHeading";
import { Panel } from "@/components/Panel";
import { db } from "@/services/storage.js";
import { ConfigHistoryTable } from "@/features/history/components/ConfigHistoryTable/index.jsx";
import { ReceiptTable } from "@/features/history/components/ReceiptTable/index.jsx";
export function PricingHistory() {
  return (
    <>
      <PageHeading
        title={"Lịch sử giá & nhập kho"}
        description="Đợt bạc, cấu hình, biến động giá và các lô nhập thử nghiệm."
      />
      <Panel>
        <h2>Lịch sử cấu hình giá</h2>
        <ConfigHistoryTable rows={db.configHistory.slice().reverse()} />
      </Panel>
      <Panel>
        <h2>Lịch sử nhập kho</h2>
        <ReceiptTable rows={db.receipts} />
      </Panel>
    </>
  );
}
