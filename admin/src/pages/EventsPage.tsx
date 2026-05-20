import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { api, getToken } from "../api";

type LocalizedString = { th: string; en: string };
type LocalizedStringArray = { th: string[]; en: string[] };

type EventRow = {
  id: number;
  title: LocalizedString;
  date: LocalizedString;
  location: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  deadline: LocalizedString;
  tags: LocalizedStringArray;
  boothPrice: number;
  remainingSeats: number;
  totalSeats: number;
  image_url: string | null;
};

type EventForm = {
  titleTh: string; titleEn: string;
  dateTh: string; dateEn: string;
  locationTh: string; locationEn: string;
  shortDescTh: string; shortDescEn: string;
  longDescTh: string; longDescEn: string;
  deadlineTh: string; deadlineEn: string;
  tagsTh: string; tagsEn: string;
  boothPrice: number;
  remainingSeats: number;
  totalSeats: number;
  image_url: string;
};

const emptyForm: EventForm = {
  titleTh: "", titleEn: "",
  dateTh: "", dateEn: "",
  locationTh: "", locationEn: "",
  shortDescTh: "", shortDescEn: "",
  longDescTh: "", longDescEn: "",
  deadlineTh: "", deadlineEn: "",
  tagsTh: "", tagsEn: "",
  boothPrice: 0,
  remainingSeats: 0,
  totalSeats: 0,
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
      titleTh: e.title?.th || "", titleEn: e.title?.en || "",
      dateTh: e.date?.th || "", dateEn: e.date?.en || "",
      locationTh: e.location?.th || "", locationEn: e.location?.en || "",
      shortDescTh: e.shortDescription?.th || "", shortDescEn: e.shortDescription?.en || "",
      longDescTh: e.longDescription?.th || "", longDescEn: e.longDescription?.en || "",
      deadlineTh: e.deadline?.th || "", deadlineEn: e.deadline?.en || "",
      tagsTh: e.tags?.th?.join(", ") || "", tagsEn: e.tags?.en?.join(", ") || "",
      boothPrice: e.boothPrice || 0,
      remainingSeats: e.remainingSeats || 0,
      totalSeats: e.totalSeats || 0,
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
      title: { th: form.titleTh, en: form.titleEn },
      date: { th: form.dateTh, en: form.dateEn },
      location: { th: form.locationTh, en: form.locationEn },
      shortDescription: { th: form.shortDescTh, en: form.shortDescEn },
      longDescription: { th: form.longDescTh, en: form.longDescEn },
      deadline: { th: form.deadlineTh, en: form.deadlineEn },
      tags: { 
        th: form.tagsTh.split(",").map(t => t.trim()).filter(Boolean), 
        en: form.tagsEn.split(",").map(t => t.trim()).filter(Boolean) 
      },
      boothPrice: Number(form.boothPrice),
      remainingSeats: Number(form.remainingSeats),
      totalSeats: Number(form.totalSeats),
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
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <label>ชื่องาน (TH)<input value={form.titleTh} onChange={(e) => setForm((s) => ({ ...s, titleTh: e.target.value }))} required /></label>
            <label>ชื่องาน (EN)<input value={form.titleEn} onChange={(e) => setForm((s) => ({ ...s, titleEn: e.target.value }))} required /></label>

            <label>วันที่ (TH)<input value={form.dateTh} onChange={(e) => setForm((s) => ({ ...s, dateTh: e.target.value }))} required /></label>
            <label>วันที่ (EN)<input value={form.dateEn} onChange={(e) => setForm((s) => ({ ...s, dateEn: e.target.value }))} required /></label>

            <label>สถานที่ (TH)<input value={form.locationTh} onChange={(e) => setForm((s) => ({ ...s, locationTh: e.target.value }))} required /></label>
            <label>สถานที่ (EN)<input value={form.locationEn} onChange={(e) => setForm((s) => ({ ...s, locationEn: e.target.value }))} required /></label>
            
            <label>รายละเอียดสั้น (TH)<input value={form.shortDescTh} onChange={(e) => setForm((s) => ({ ...s, shortDescTh: e.target.value }))} required /></label>
            <label>รายละเอียดสั้น (EN)<input value={form.shortDescEn} onChange={(e) => setForm((s) => ({ ...s, shortDescEn: e.target.value }))} required /></label>
            
            <label>รายละเอียดเต็ม (TH)<textarea rows={3} value={form.longDescTh} onChange={(e) => setForm((s) => ({ ...s, longDescTh: e.target.value }))} required /></label>
            <label>รายละเอียดเต็ม (EN)<textarea rows={3} value={form.longDescEn} onChange={(e) => setForm((s) => ({ ...s, longDescEn: e.target.value }))} required /></label>
            
            <label>เดดไลน์ (TH)<input value={form.deadlineTh} onChange={(e) => setForm((s) => ({ ...s, deadlineTh: e.target.value }))} required /></label>
            <label>เดดไลน์ (EN)<input value={form.deadlineEn} onChange={(e) => setForm((s) => ({ ...s, deadlineEn: e.target.value }))} required /></label>
            
            <label>Tags (TH คั่นด้วยลูกน้ำ)<input value={form.tagsTh} onChange={(e) => setForm((s) => ({ ...s, tagsTh: e.target.value }))} required /></label>
            <label>Tags (EN คั่นด้วยลูกน้ำ)<input value={form.tagsEn} onChange={(e) => setForm((s) => ({ ...s, tagsEn: e.target.value }))} required /></label>
            
            <label>ราคาบูธเริ่มต้น (Booth Price)<input type="number" value={form.boothPrice} onChange={(e) => setForm((s) => ({ ...s, boothPrice: Number(e.target.value) }))} required /></label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <label>ที่นั่งเหลือ<input type="number" value={form.remainingSeats} onChange={(e) => setForm((s) => ({ ...s, remainingSeats: Number(e.target.value) }))} required /></label>
              <label>ที่นั่งทั้งหมด<input type="number" value={form.totalSeats} onChange={(e) => setForm((s) => ({ ...s, totalSeats: Number(e.target.value) }))} required /></label>
            </div>
        </div>

        <label style={{ marginTop: '1rem' }}>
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
                  <td>{e.title?.th}</td>
                  <td>{e.date?.th}</td>
                  <td>{e.location?.th}</td>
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
