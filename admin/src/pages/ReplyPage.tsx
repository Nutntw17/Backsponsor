import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api } from "../api";

type RegPreview = {
  id: number;
  event_id: number;
  event_title: string;
  name: string;
  email: string;
  phone: string;
  status: string;
};

type ReplyLog = {
  id: number;
  registration_id: number;
  reply: string;
  created_at: string;
  event_id: number;
  event_title: string;
  registrant_name: string;
  registrant_email: string;
};

export default function ReplyPage() {
  const [registrationId, setRegistrationId] = useState("");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<RegPreview | null>(null);
  const [previewErr, setPreviewErr] = useState("");
  const [history, setHistory] = useState<ReplyLog[]>([]);

  useEffect(() => {
    const id = parseInt(registrationId, 10);
    if (isNaN(id) || id < 1) {
      setPreview(null);
      setPreviewErr("");
      return;
    }
    const t = window.setTimeout(() => {
      void (async () => {
        const res = await api<RegPreview>(`/registrations/${id}`);
        if (!res.success || !res.data) {
          setPreview(null);
          setPreviewErr(res.message || "ไม่พบรายการนี้");
          return;
        }
        setPreview(res.data);
        setPreviewErr("");
      })();
    }, 400);
    return () => window.clearTimeout(t);
  }, [registrationId]);

  useEffect(() => {
    void (async () => {
      const res = await api<ReplyLog[]>("/replies?limit=60");
      if (res.success && res.data) {
        setHistory(res.data);
      }
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    const id = parseInt(registrationId, 10);
    if (isNaN(id) || !text.trim()) {
      setErr("กรอกเลข registration และข้อความ");
      return;
    }
    setLoading(true);
    const res = await api("/replies", {
      method: "POST",
      body: JSON.stringify({ registration_id: id, reply: text.trim() }),
    });
    setLoading(false);
    if (!res.success) {
      setErr(res.message || "ส่งไม่สำเร็จ");
      return;
    }
    setMsg("ส่งข้อความตอบกลับแล้ว (สถานะจะเป็น contacted)");
    setText("");
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>ตอบกลับผู้สมัคร</h2>
        <p className="lead">
          พิมพ์เลข ID แล้วระบบจะแสดงว่าเป็นคนสมัคร<strong>งานไหน</strong> — กันส่งผิดงาน
        </p>
      </header>
      <form className="form-stack" onSubmit={onSubmit}>
        <label>
          Registration ID
          <input
            type="number"
            min={1}
            value={registrationId}
            onChange={(e) => setRegistrationId(e.target.value)}
            required
          />
        </label>

        {preview && (
          <div className="reply-preview" role="status">
            <div className="reply-preview-title">ยืนยันก่อนส่ง</div>
            <p>
              <strong>งาน:</strong>{" "}
              <span className="event-tag">{preview.event_title}</span>
              <span className="muted small"> (งาน #{preview.event_id})</span>
            </p>
            <p>
              <strong>ผู้สมัคร:</strong> {preview.name}{" "}
              <span className="muted">· {preview.email}</span>
            </p>
            <p className="muted small">สถานะ: {preview.status}</p>
          </div>
        )}

        {registrationId && previewErr && !preview && (
          <p className="error">{previewErr}</p>
        )}

        <label>
          ข้อความตอบกลับ
          <textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
        </label>
        {err && <p className="error">{err}</p>}
        {msg && <p className="ok">{msg}</p>}
        <button type="submit" disabled={loading || !preview}>
          {loading ? "กำลังส่ง…" : "ส่งข้อความ"}
        </button>
      </form>

      <section className="block">
        <div className="block-head">
          <div className="key">ประวัติการตอบกลับล่าสุด</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>เวลา</th>
                <th>งาน</th>
                <th>ผู้สมัคร</th>
                <th>ข้อความ</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td>{new Date(h.created_at).toLocaleString("th-TH")}</td>
                  <td>
                    <span className="event-tag">{h.event_title}</span>
                    <span className="muted small"> #{h.event_id}</span>
                  </td>
                  <td>
                    {h.registrant_name}
                    <div className="muted small">{h.registrant_email}</div>
                  </td>
                  <td>{h.reply}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
