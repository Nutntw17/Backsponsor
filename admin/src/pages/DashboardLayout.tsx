import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearToken } from "../api";

export default function DashboardLayout() {
  const navigate = useNavigate();

  function logout() {
    clearToken();
    navigate("/login");
  }

  return (
    <div className="shell">
      <aside className="sidebar" aria-label="เมนูหลัก">
        <div className="sidebar-header">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              ◆
            </span>
            <div>
              <div>แผงจัดการ</div>
              <div className="brand-sub">Event Sponsorship</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="เมนูแอป">
          <div className="nav-group">
            <span className="nav-label">เริ่มต้น</span>
            <NavLink to="/" end>
              ภาพรวม
            </NavLink>
          </div>
          <div className="nav-group">
            <span className="nav-label">เนื้อหาเว็บ</span>
            <NavLink to="/events">จัดการงานอีเวนต์</NavLink>
            <NavLink to="/landing">หน้า Landing / งาน</NavLink>
            <NavLink to="/site">ข้อความทั่วไป</NavLink>
          </div>
          <div className="nav-group">
            <span className="nav-label">ลูกค้า</span>
            <NavLink to="/registrations">รายชื่อผู้สมัคร</NavLink>
            <NavLink to="/reply">ตอบกลับข้อความ</NavLink>
            <NavLink to="/uploads">อัปโหลดไฟล์</NavLink>
          </div>
          <div className="nav-group">
            <span className="nav-label">ระบบ</span>
            <NavLink to="/settings">ตั้งค่าบัญชี</NavLink>
          </div>
        </nav>

        <div className="sidebar-foot">
          <a href="/docs" target="_blank" rel="noreferrer">
            เอกสาร API (Swagger)
          </a>
          <button type="button" className="link-btn" onClick={logout}>
            ออกจากระบบ
          </button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
