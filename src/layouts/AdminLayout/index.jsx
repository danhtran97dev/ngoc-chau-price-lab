import { exportSnapshot } from "@/features/data/exportSnapshot.js";
import { ActionButton } from "@/components/ActionButton";
import { Fragment, useEffect, useState, useSyncExternalStore } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "@/layouts/Sidebar";
import Header from "@/layouts/Header";
import { storageOK } from "@/services/storage.js";
import { closeModal } from "@/components/Modal/dialogStore.js";
import {
  getPageRevision,
  setNavigator,
  subscribeToRefresh,
} from "@/app/navigation.js";
export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const revision = useSyncExternalStore(subscribeToRefresh, getPageRevision);
  const [collapsed, setCollapsed] = useState(false);
  const [menuKey, setMenuKey] = useState(null);
  const mobileOpen = menuKey === location.key;
  useEffect(() => setNavigator(navigate), [navigate]);
  useEffect(() => {
    closeModal();
    window.scrollTo(0, 0);
  }, [location.key]);
  return (
    <div className={"shell" + (collapsed ? " collapsed" : "")}>
      <Sidebar mobileOpen={mobileOpen} />
      <main className="main">
        <Header
          path={location.pathname}
          onCollapse={() => setCollapsed((value) => !value)}
          onMenu={() => setMenuKey(mobileOpen ? null : location.key)}
        />
        <div className="wrap" id="app">
          {!storageOK && (
            <div className="notice warn session-warning">
              <div>
                <strong>Đang lưu tạm trong phiên này</strong>
                <div>
                  Trình duyệt không cho lưu lâu dài. Xuất bản sao JSON trước khi
                  tải lại hoặc đóng trang.
                </div>
              </div>
              <ActionButton
                label="Xuất bản sao JSON"
                action="export-json"
                className="small"
                options={{
                  onClick: exportSnapshot,
                }}
              />
            </div>
          )}
          <Fragment key={location.key + ":" + revision}>
            <Outlet />
          </Fragment>
          <footer className="note-footer">
            Ngọc Châu · v0.9.0 · ReactJS thử nghiệm độc lập · Không kết nối CMS
            thật. Giá và nguồn NCC bổ sung chỉ là giả lập.
          </footer>
        </div>
      </main>
    </div>
  );
}
