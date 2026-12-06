import { Fragment } from "react";
import { NavLink } from "react-router-dom";
import { navItems } from "./navigation.js";
export default function Sidebar({ mobileOpen }) {
  return (
    <aside className={"sidebar" + (mobileOpen ? " open" : "")} id="sidebar">
      <div className="brand">
        <img src="/logo.webp" alt="Logo Ngọc Châu" />
        <div>
          <strong>NGỌC CHÂU</strong>
          <small>Phòng thử nghiệm nghiệp vụ</small>
        </div>
      </div>
      <nav className="nav" id="nav">
        {navItems.map(([url, title, icon, section]) => (
          <Fragment key={url}>
            {section && <div className="nav-label">{section}</div>}
            <NavLink
              to={url}
              title={title}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <span className="sym">{icon}</span>
              <span className="nav-text">{title}</span>
            </NavLink>
          </Fragment>
        ))}
      </nav>
      <div className="sidebar-foot">
        Prototype · v0.9.0 · ReactJS
        <br />
        Chỉ sử dụng dữ liệu mô phỏng
      </div>
    </aside>
  );
}
