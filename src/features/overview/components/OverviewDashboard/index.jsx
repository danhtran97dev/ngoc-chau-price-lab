import { AppLink } from "@/components/AppLink";
import { PageHeading } from "@/components/PageHeading";
import { Metric } from "@/components/Metric";
import { KeyValue } from "@/components/KeyValue";
import { Panel } from "@/components/Panel";
import { KeyValueList } from "@/components/KeyValueList";
import { statPrice } from "@/features/pricing/summarizePricing.js";
import { db } from "@/services/storage.js";
import { vnd } from "@/utils/format.js";
import { signed, direction } from "@/features/pricing/format.js";
import { Fragment } from "react";
import { ConfigHistoryTable } from "@/features/history/components/ConfigHistoryTable/index.jsx";
export function OverviewDashboard() {
  const s = db.settings,
    a = statPrice();
  return (
    <>
      <PageHeading
        title="Tổng quan thử nghiệm"
        description="Kiểm chứng vòng đời định giá đồ món, không tác động hệ thống đang vận hành."
        actions={
          <>
            <AppLink
              to="/calculator"
              label="Thử tính giá"
              className="pill-link"
            />
            <AppLink
              to="/settings/silver"
              label="Cài đặt giá bạc"
              className="pill-link"
            />
          </>
        }
      />
      <div className="banner">
        <strong>Phòng thử nghiệm · v0.9.0</strong>
        <br />
        <span className="muted">
          23 SKU tham khảo từ CMS và 15 SKU giả lập lúc khởi tạo. Dữ liệu NCC,
          mốc bạc và lịch sử mở đầu là giả định thử nghiệm.
        </span>
      </div>
      <div className="metrics">
        <Metric label="Giá bạc gốc" value={vnd(s.base)} />
        <Metric label="Giá bạc hiện tại" value={vnd(s.current)} />
        <Metric
          label="Điều chỉnh đồ món"
          value={signed(direction(s))}
          description={"Đợt bạc #" + s.epoch}
        />
        <Metric
          label="SKU"
          value={db.skus.length}
          description={db.products.length + " sản phẩm cha"}
        />
      </div>
      <div className="metrics">
        <Metric
          label="Cưỡng chế không điều chỉnh"
          value={a.forced}
          description={s.protect ? "Dưới " + vnd(s.threshold) : "Tắt"}
        />
        <Metric label="Ngoại lệ SKU" value={a.except} />
        <Metric label="Giá bán thủ công" value={a.manual} />
        <Metric
          label="Tổng tồn"
          value={db.skus.reduce((t, s) => t + s.stock, 0)}
          description="Bao gồm hàng mẫu"
        />
      </div>
      <div className="grid2">
        <Panel>
          <h2>Luồng thử nghiệm</h2>
          <div className="lines">
            {[
              ["Thử công thức", "/calculator"],
              ["Tạo sản phẩm / SKU", "/inventory/create"],
              ["Thay đổi giá bạc", "/settings/silver"],
              ["Kiểm chứng lịch sử", "/history"],
            ].map(([t, r], itemIndex) => (
              <Fragment key={itemIndex}>
                <KeyValue label={t} value={<AppLink to={r} label="Mở" />} />
              </Fragment>
            ))}
          </div>
        </Panel>
        <Panel>
          <h2>Cấu hình đang áp dụng</h2>
          <KeyValueList
            pairs={[
              ["Phiên bản", s.version],
              ["Bậc cộng", s.bands.rows.length],
              [
                "Nhóm giá cha",
                Object.values(s.groups).reduce((n, g) => n + g.rows.length, 0),
              ],
              [
                "Nhóm giá con",
                Object.values(s.groups)
                  .flatMap((g) => g.rows)
                  .reduce((n, g) => n + g.children.length, 0),
              ],
              [
                "Mốc làm tròn A/B",
                s.roundA.rows.length + " / " + s.roundB.rows.length,
              ],
              ["SKU lỗi", a.errors],
            ]}
          />
        </Panel>
      </div>
      <Panel>
        <h2>Thao tác giá gần đây</h2>
        <ConfigHistoryTable rows={db.configHistory.slice(-5).reverse()} />
      </Panel>
    </>
  );
}
