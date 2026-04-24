import { useState } from "react";
import type { FormEvent } from "react";
import { api, clearToken } from "../api";

export default function SettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (newPassword.length < 6) {
      setErr("รหัสผ่านใหม่ต้องอย่างน้อย 6 ตัวอักษร");
      return;
    }
    if (newPassword !== confirm) {
      setErr("รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน");
      return;
    }

    setLoading(true);
    const res = await api("/auth/password", {
      method: "PUT",
      body: JSON.stringify({
        current_password: currentPassword,
        new_password: newPassword,
      }),
    });
    setLoading(false);
    if (!res.success) {
      setErr(res.message || "เปลี่ยนรหัสผ่านไม่สำเร็จ");
      return;
    }
    setMsg("เปลี่ยนรหัสผ่านแล้ว กรุณาเข้าสู่ระบบใหม่");
    setCurrentPassword("");
    setNewPassword("");
    setConfirm("");
    window.setTimeout(() => {
      clearToken();
      window.location.hash = "#/login";
    }, 1200);
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>ตั้งค่าบัญชี</h2>
        <p className="lead">เปลี่ยนรหัสผ่านสำหรับผู้ดูแลระบบ</p>
      </header>
      <form className="form-stack block" onSubmit={onSubmit}>
        <label>
          รหัสผ่านปัจจุบัน
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </label>
        <label>
          รหัสผ่านใหม่
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </label>
        <label>
          ยืนยันรหัสผ่านใหม่
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </label>
        {err && <p className="error">{err}</p>}
        {msg && <p className="ok">{msg}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "กำลังบันทึก..." : "เปลี่ยนรหัสผ่าน"}
        </button>
      </form>
    </div>
  );
}
