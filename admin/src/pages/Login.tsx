import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, getToken, setToken } from "../api";

export default function Login() {
  const navigate = useNavigate();

  useEffect(() => {
    if (getToken()) {
      navigate("/", { replace: true });
    }
  }, [navigate]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const res = await api<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (!res.success || !res.data?.token) {
        setErr(res.message || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }
      setToken(res.data.token);
      navigate("/");
    } catch {
      setErr("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card" onSubmit={onSubmit}>
        <div className="login-badge">เฉพาะผู้ดูแล</div>
        <h1>เข้าสู่ระบบ</h1>
        <p className="lead">
          จัดการเนื้อหา Landing ข้อความบนเว็บ และข้อความถึงผู้สมัคร
        </p>
        <label>
          อีเมล
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          รหัสผ่าน
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {err && <p className="error">{err}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "กำลังเข้า…" : "เข้าสู่ระบบ"}
        </button>
      </form>
    </div>
  );
}
