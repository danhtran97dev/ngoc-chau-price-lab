import { navItems } from "@/layouts/Sidebar/navigation.js";
import { db, storageOK } from "@/services/storage.js";
import { direction, signed } from "@/features/pricing/format.js";
import { money } from "@/utils/format.js";

export default function Header({ path, onCollapse, onMenu }) {
  const title =
    navItems.find(([url]) => path.startsWith(url))?.[1] || "Ngọc Châu";
  return (
    <header className="top">
      <div className="row start">
        <button
          className="mobile-toggle"
          id="menuToggle"
          aria-label="Mở menu"
          onClick={onMenu}
        >
          ☰
        </button>
        <strong id="topTitle">
          <span className="top-title">
            <button
              type="button"
              data-action="sidebar-toggle"
              className="sidebar-toggle"
              aria-label="Thu gọn menu"
              onClick={onCollapse}
            >
              ☰
            </button>{" "}
            {title}
          </span>
        </strong>
      </div>
      <div className="top-right">
        <span className="top-silver" id="topSilver">
          Bạc {money(db.settings.current)} · {signed(direction(db.settings))}
        </span>
        <span className="flag">MÔI TRƯỜNG THỬ NGHIỆM</span>
        <span
          className={"tag " + (storageOK ? "good" : "bad")}
          id="storageState"
          title={
            storageOK
              ? "Dữ liệu được lưu trên trình duyệt"
              : "Dữ liệu tạm thời. Xuất JSON trước khi tải lại hoặc đóng trang."
          }
        >
          {storageOK ? "Local Storage" : "Chỉ lưu phiên"}
        </span>
        <div className="avatar">NC</div>
      </div>
    </header>
  );
}
