import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api, getToken } from "../api";

type EventRow = {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  image_url: string | null;
};

type EventForm = {
  title: string;
  description: string;
  date: string;
  location: string;
  image_url: string;
};

const emptyForm: EventForm = {
  title: "",
  description: "",
  date: "",
  location: "",
  image_url: "",
};

export default function EventsPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  async function load() {
    setLoading(true);
    const res = await api<EventRow[]>("/events");
    setLoading(false);
    if (!res.success || !res.data) {
      setErr(res.message || "โหลดรายการงานไม่สำเร็จ");
      return;
    }
    setErr("");
    setEvents(res.data);
  }

  useEffect(() => {
    void load();
  }, []);

  function onEdit(e: EventRow) {
    setEditingId(e.id);
    setForm({
      title: e.title,
      description: e.description,
      date: e.date ? new Date(e.date).toISOString().slice(0, 16) : "",
      location: e.location,
      image_url: e.image_url || "",
    });
    setMsg("");
    setErr("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
    setUploadFile(null);
  }

  async function uploadImage() {
    if (!uploadFile) {
      setErr("กรุณาเลือกไฟล์รูปก่อนอัปโหลด");
      return;
    }
    setErr("");
    setMsg("");
    setUploading(true);
    const fd = new FormData();
    fd.append("file", uploadFile);
    try {
      const res = await fetch("/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getToken() || ""}`,
        },
        body: fd,
      });
      const body = (await res.json()) as {
        success: boolean;
        message: string;
        data?: { url: string };
      };
      if (!body.success || !body.data?.url) {
        setErr(body.message || "อัปโหลดไม่สำเร็จ");
        setUploading(false);
        return;
      }
      setForm((s) => ({ ...s, image_url: body.data!.url }));
      setMsg("อัปโหลดแล้ว และใส่ URL ให้เรียบร้อย");
      setUploadFile(null);
    } catch {
      setErr("อัปโหลดไม่สำเร็จ");
    }
    setUploading(false);
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setSaving(true);
    setMsg("");
    setErr("");
    const payload = {
      ...form,
      date: new Date(form.date).toISOString(),
      image_url: form.image_url.trim() || undefined,
    };
    const res = editingId
      ? await api(`/events/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        })
      : await api("/events", {
          method: "POST",
          body: JSON.stringify(payload),
        });
    setSaving(false);
    if (!res.success) {
      setErr(res.message || "บันทึกไม่สำเร็จ");
      return;
    }
    setMsg(editingId ? "อัปเดตงานแล้ว" : "สร้างงานใหม่แล้ว");
    resetForm();
    await load();
  }

  async function onDelete(id: number) {
    if (!window.confirm("ต้องการลบงานนี้ใช่ไหม?")) return;
    const res = await api(`/events/${id}`, { method: "DELETE" });
    if (!res.success) {
      setErr(res.message || "ลบไม่สำเร็จ");
      return;
    }
    await load();
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>จัดการงานอีเวนต์</h2>
        <p className="lead">เพิ่ม แก้ไข ลบงานที่ใช้รับสมัครและแสดงบนเว็บ</p>
      </header>

      <form className="form-stack block" onSubmit={onSubmit}>
        <div className="block-head">
          <div className="key">{editingId ? `แก้ไขงาน #${editingId}` : "สร้างงานใหม่"}</div>
        </div>
        <label>
          ชื่องาน
          <input
            value={form.title}
            onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
            required
          />
        </label>
        <label>
          รายละเอียด
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) =>
              setForm((s) => ({ ...s, description: e.target.value }))
            }
            required
          />
        </label>
        <label>
          วันที่/เวลา
          <input
            type="datetime-local"
            value={form.date}
            onChange={(e) => setForm((s) => ({ ...s, date: e.target.value }))}
            required
          />
        </label>
        <label>
          สถานที่
          <input
            value={form.location}
            onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
            required
          />
        </label>
        <label>
          URL รูป (ถ้ามี)
          <input
            value={form.image_url}
            onChange={(e) =>
              setForm((s) => ({ ...s, image_url: e.target.value }))
            }
          />
        </label>
        <div className="row-actions">
          <label style={{ marginTop: 0 }}>
            อัปโหลดรูปแล้วใส่ URL ให้อัตโนมัติ
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
            />
          </label>
          <button
            type="button"
            className="btn-secondary"
            disabled={uploading || !uploadFile}
            onClick={() => void uploadImage()}
          >
            {uploading ? "กำลังอัปโหลด..." : "อัปโหลดรูป"}
          </button>
        </div>
        {err && <p className="error">{err}</p>}
        {msg && <p className="ok">{msg}</p>}
        <div className="row-actions">
          <button type="submit" disabled={saving}>
            {saving ? "กำลังบันทึก..." : editingId ? "บันทึกการแก้ไข" : "สร้างงาน"}
          </button>
          {editingId && (
            <button
              type="button"
              className="btn-secondary"
              onClick={resetForm}
            >
              ยกเลิกแก้ไข
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="muted">กำลังโหลด...</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>ชื่องาน</th>
                <th>วันที่</th>
                <th>สถานที่</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.title}</td>
                  <td>{new Date(e.date).toLocaleString("th-TH")}</td>
                  <td>{e.location}</td>
                  <td>
                    <button className="btn-secondary" onClick={() => onEdit(e)}>
                      แก้ไข
                    </button>
                    <button
                      className="btn-secondary danger"
                      onClick={() => void onDelete(e.id)}
                    >
                      ลบ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
