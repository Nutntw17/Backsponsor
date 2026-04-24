import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import { api } from "../api";

type Summary = {
  total: number;
  pending: number;
  contacted: number;
  recent_7d: number;
};
type EventRow = { id: number };

export default function Home() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [eventCount, setEventCount] = useState(0);

  useEffect(() => {
    void (async () => {
      const [s, e] = await Promise.all([
        api<Summary>("/registrations/summary"),
        api<EventRow[]>("/events"),
      ]);
      if (s.success && s.data) setSummary(s.data);
      if (e.success && e.data) setEventCount(e.data.length);
    })();
  }, []);

  return (
    <div className="page">
      <header className="page-header">
        <h2>ภาพรวม</h2>
        <p className="lead">
          เลือกงานจากเมนูซ้าย หรือใช้ทางลัดด้านล่าง — ลำดับแนะนำ: แก้ Landing
          ก่อน แล้วค่อยดูผู้สมัคร
        </p>
      </header>

      {summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">งานทั้งหมด</div>
            <div className="stat-value">{eventCount}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">ผู้สมัครทั้งหมด</div>
            <div className="stat-value">{summary.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">รอตอบกลับ</div>
            <div className="stat-value">{summary.pending}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">7 วันล่าสุด</div>
            <div className="stat-value">{summary.recent_7d}</div>
          </div>
        </div>
      )}

      <div className="quick-grid">
        <NavLink className="quick-card" to="/events">
          <div className="quick-card-title">จัดการงานอีเวนต์</div>
          <div className="quick-card-desc">สร้าง แก้ไข ลบงานได้จากแอดมิน</div>
        </NavLink>
        <NavLink className="quick-card" to="/landing">
          <div className="quick-card-title">หน้า Landing / งาน</div>
          <div className="quick-card-desc">
            Hero, แพ็กเกจ, ไทม์ไลน์, แกลเลอรี่, สปอนเซอร์
          </div>
        </NavLink>
        <NavLink className="quick-card" to="/site">
          <div className="quick-card-title">ข้อความทั่วไป</div>
          <div className="quick-card-desc">Hero เล็ก, ติดต่อ, Footer</div>
        </NavLink>
        <NavLink className="quick-card" to="/registrations">
          <div className="quick-card-title">ผู้สมัคร</div>
          <div className="quick-card-desc">ดูรายชื่อและสถานะ</div>
        </NavLink>
        <NavLink className="quick-card" to="/reply">
          <div className="quick-card-title">ตอบกลับ</div>
          <div className="quick-card-desc">ส่งข้อความตามเลข ID</div>
        </NavLink>
        <NavLink className="quick-card" to="/uploads">
          <div className="quick-card-title">อัปโหลดรูป</div>
          <div className="quick-card-desc">อัปโหลดแล้วคัดลอก URL ไปวางได้ทันที</div>
        </NavLink>
      </div>

      <ul className="tips">
        <li>
          <strong>หน้า Landing</strong> — ข้อความส่วนใหญ่ของหน้างาน (ดึงจาก{" "}
          <code>GET /site/public</code> ฟิลด์ <code>landing</code>)
        </li>
        <li>
          <strong>ข้อความทั่วไป</strong> — บล็อก hero / contact / footer แยกต่างหาก
        </li>
        <li>
          <strong>ผู้สมัคร</strong> — สถานะ pending / contacted
        </li>
      </ul>
    </div>
  );
}
