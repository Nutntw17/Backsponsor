import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../api";

type Reg = {
  id: number;
  event_id: number;
  event_title: string;
  name: string;
  email: string;
  phone: string;
  message: string | null;
  status: string;
  created_at: string;
};

type EventRow = { id: number; title: string };

type RegistrationListResponse = {
  rows: Reg[];
  total: number;
  limit: number;
  offset: number;
};

export default function Registrations() {
  const [list, setList] = useState<Reg[]>([]);
  const [total, setTotal] = useState(0);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [eventFilter, setEventFilter] = useState<string>("");
  const [groupByEvent, setGroupByEvent] = useState(true);
  const [status, setStatus] = useState<string>("");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(100);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setErr("");
    setLoading(true);
    const q = new URLSearchParams({
      limit: String(limit),
      offset: String((page - 1) * limit),
    });
    if (eventFilter) {
      q.set("event_id", eventFilter);
    }
    if (status) {
      q.set("status", status);
    }
    if (keyword.trim()) {
      q.set("q", keyword.trim());
    }
    const res = await api<RegistrationListResponse | Reg[]>(
      `/registrations?${q.toString()}`
    );
    if (!res.success || !res.data) {
      setErr(res.message || "โหลดไม่สำเร็จ");
      setLoading(false);
      return;
    }
    if (Array.isArray(res.data)) {
      // รองรับรูปแบบเดิมที่ backend ส่งเป็น array ตรงๆ
      setList(res.data);
      setTotal(res.data.length);
    } else {
      setList(res.data.rows);
      setTotal(res.data.total);
    }
    setLoading(false);
  }, [eventFilter, keyword, limit, page, status]);

  useEffect(() => {
    void (async () => {
      const ev = await api<EventRow[]>("/events");
      if (ev.success && ev.data) {
        setEvents(ev.data);
      }
    })();
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [eventFilter, status, keyword]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const grouped = useMemo(() => {
    const map = new Map<
      number,
      { title: string; rows: Reg[] }
    >();
    for (const r of list) {
      const g = map.get(r.event_id);
      if (g) {
        g.rows.push(r);
      } else {
        map.set(r.event_id, { title: r.event_title, rows: [r] });
      }
    }
    return Array.from(map.entries()).sort((a, b) =>
      a[1].title.localeCompare(b[1].title, "th")
    );
  }, [list]);

  if (loading) {
    return <p className="muted">กำลังโหลด…</p>;
  }

  function renderTable(rows: Reg[]) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>งาน / กิจกรรม</th>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>โทร</th>
              <th>สถานะ</th>
              <th>วันที่สมัคร</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <code className="reg-id">{r.id}</code>
                </td>
                <td>
                  <span className="event-tag">{r.event_title}</span>
                  <span className="muted small"> #{r.event_id}</span>
                </td>
                <td>{r.name}</td>
                <td>{r.email}</td>
                <td>{r.phone}</td>
                <td>
                  <span className={`pill ${r.status}`}>{r.status}</span>
                </td>
                <td>{new Date(r.created_at).toLocaleString("th-TH")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  function exportCsv() {
    const rows = list.map((r) => [
      r.id,
      r.event_id,
      r.event_title,
      r.name,
      r.email,
      r.phone,
      r.status,
      r.created_at,
    ]);
    const header = [
      "registration_id",
      "event_id",
      "event_title",
      "name",
      "email",
      "phone",
      "status",
      "created_at",
    ];
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");
    const blob = new Blob([`\ufeff${csv}`], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `registrations-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function clearFilters() {
    setEventFilter("");
    setStatus("");
    setKeyword("");
    setGroupByEvent(true);
    setPage(1);
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>รายชื่อผู้สมัคร</h2>
        <p className="lead">
          แต่ละแถวผูกกับ <strong>งานหนึ่งงาน</strong> ชัดเจน — ใช้ตัวกรองด้านล่างเพื่อดูทีละงาน
          หรือจัดกลุ่มตามงานเพื่อไม่สับสน
        </p>
      </header>

      <div className="reg-toolbar">
        <label className="toolbar-field">
          <span className="toolbar-label">แสดงเฉพาะงาน</span>
          <select
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
          >
            <option value="">ทั้งหมด</option>
            {events.map((ev) => (
              <option key={ev.id} value={String(ev.id)}>
                {ev.title}
              </option>
            ))}
          </select>
        </label>
        <label className="toolbar-check">
          <input
            type="checkbox"
            checked={groupByEvent}
            onChange={(e) => setGroupByEvent(e.target.checked)}
          />
          จัดกลุ่มตามงาน
        </label>
        <label className="toolbar-field">
          <span className="toolbar-label">สถานะ</span>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">ทั้งหมด</option>
            <option value="pending">pending</option>
            <option value="contacted">contacted</option>
          </select>
        </label>
        <label className="toolbar-field">
          <span className="toolbar-label">ค้นหา (ชื่อ/อีเมล/เบอร์)</span>
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="พิมพ์คำค้น"
          />
        </label>
        <button type="button" className="btn-secondary" onClick={exportCsv}>
          ส่งออก CSV (หน้านี้)
        </button>
        <button type="button" className="btn-secondary" onClick={clearFilters}>
          ล้างตัวกรอง
        </button>
      </div>

      {err && <p className="error">{err}</p>}

      {groupByEvent && !eventFilter ? (
        grouped.map(([eventId, { title, rows }]) => (
          <section key={eventId} className="event-group-block">
            <h3 className="event-group-title">
              <span className="event-tag">{title}</span>
              <span className="event-meta">
                รหัสงาน #{eventId} · {rows.length} คน
              </span>
            </h3>
            {renderTable(rows)}
          </section>
        ))
      ) : (
        renderTable(list)
      )}

      {list.length === 0 && !err && (
        <p className="muted">ยังไม่มีข้อมูลสมัครในช่วงที่เลือก</p>
      )}

      <div className="pager">
        <button
          className="btn-secondary"
          type="button"
          disabled={page <= 1 || loading}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          ก่อนหน้า
        </button>
        <span className="muted">
          หน้า {page} / {totalPages} · ทั้งหมด {total} รายการ
        </span>
        <button
          className="btn-secondary"
          type="button"
          disabled={page >= totalPages || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          ถัดไป
        </button>
      </div>
    </div>
  );
}
