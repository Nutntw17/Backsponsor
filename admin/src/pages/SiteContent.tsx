import { useEffect, useState } from "react";
import { api } from "../api";

type Row = { key: string; value: Record<string, unknown>; updated_at: string };

function str(v: unknown): string {
  return v == null ? "" : String(v);
}

export default function SiteContent() {
  const [rows, setRows] = useState<Row[]>([]);
  const [hero, setHero] = useState({
    title: "",
    subtitle: "",
    ctaLabel: "",
  });
  const [contact, setContact] = useState({
    email: "",
    phone: "",
    lineId: "",
  });
  const [footer, setFooter] = useState({ copy: "" });
  const [extraDrafts, setExtraDrafts] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  function applyRows(data: Row[]) {
    setRows(data);
    const map = Object.fromEntries(data.map((r) => [r.key, r])) as Record<
      string,
      Row
    >;

    const h = map.hero?.value ?? {};
    setHero({
      title: str(h.title),
      subtitle: str(h.subtitle),
      ctaLabel: str(h.ctaLabel),
    });

    const c = map.contact?.value ?? {};
    setContact({
      email: str(c.email),
      phone: str(c.phone),
      lineId: str(c.lineId),
    });

    const f = map.footer?.value ?? {};
    setFooter({ copy: str(f.copy) });

    const extras: Record<string, string> = {};
    for (const r of data) {
      if (!["hero", "contact", "footer"].includes(r.key)) {
        extras[r.key] = JSON.stringify(r.value, null, 2);
      }
    }
    setExtraDrafts(extras);
  }

  async function load() {
    setErr("");
    setLoading(true);
    const res = await api<Row[]>("/site");
    if (!res.success || !res.data) {
      setErr(res.message || "โหลดไม่สำเร็จ");
      setLoading(false);
      return;
    }
    applyRows(res.data);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  async function saveKey(key: string, value: Record<string, unknown>) {
    setMsg("");
    setErr("");
    setSaving(key);
    const res = await api<Row>(`/site/${encodeURIComponent(key)}`, {
      method: "PUT",
      body: JSON.stringify({ value }),
    });
    setSaving(null);
    if (!res.success) {
      setErr(res.message || "บันทึกไม่สำเร็จ");
      return;
    }
    setMsg(`บันทึกส่วน "${key}" แล้ว`);
    void load();
  }

  async function saveExtra(key: string) {
    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(extraDrafts[key] || "{}") as Record<string, unknown>;
    } catch {
      setErr(`JSON ของ "${key}" ไม่ถูกต้อง`);
      return;
    }
    await saveKey(key, parsed);
  }

  if (loading) {
    return <p className="muted">กำลังโหลด…</p>;
  }

  const heroRow = rows.find((r) => r.key === "hero");
  const contactRow = rows.find((r) => r.key === "contact");
  const footerRow = rows.find((r) => r.key === "footer");
  const extraKeys = rows
    .map((r) => r.key)
    .filter((k) => !["hero", "contact", "footer"].includes(k));

  return (
    <div className="page site-forms">
      <header className="page-header">
        <h2>ข้อความทั่วไป</h2>
        <p className="lead">
          แก้ทีละส่วนแล้วกดบันทึก — หน้าบ้านดึงจาก{" "}
          <code>GET /site/public</code> (คีย์ hero / contact / footer)
        </p>
      </header>
      {err && <p className="error">{err}</p>}
      {msg && <p className="ok">{msg}</p>}

      <section className="block site-section">
        <div className="block-head">
          <span className="key">ส่วนหัว (Hero)</span>
          {heroRow && (
            <span className="muted small">
              อัปเดตล่าสุด{" "}
              {new Date(heroRow.updated_at).toLocaleString("th-TH")}
            </span>
          )}
        </div>
        <p className="muted small section-hint">
          ข้อความใหญ่ด้านบนหน้าแรก
        </p>
        <div className="form-stack">
          <label>
            หัวข้อหลัก
            <input
              type="text"
              value={hero.title}
              onChange={(e) =>
                setHero((s) => ({ ...s, title: e.target.value }))
              }
            />
          </label>
          <label>
            คำอธิบายสั้น ๆ
            <input
              type="text"
              value={hero.subtitle}
              onChange={(e) =>
                setHero((s) => ({ ...s, subtitle: e.target.value }))
              }
            />
          </label>
          <label>
            ข้อความบนปุ่ม
            <input
              type="text"
              value={hero.ctaLabel}
              onChange={(e) =>
                setHero((s) => ({ ...s, ctaLabel: e.target.value }))
              }
            />
          </label>
        </div>
        <button
          type="button"
          disabled={saving === "hero"}
          onClick={() =>
            void saveKey("hero", {
              title: hero.title.trim(),
              subtitle: hero.subtitle.trim(),
              ctaLabel: hero.ctaLabel.trim(),
            })
          }
        >
          {saving === "hero" ? "กำลังบันทึก…" : "บันทึกส่วนหัว"}
        </button>
      </section>

      <section className="block site-section">
        <div className="block-head">
          <span className="key">ติดต่อ</span>
          {contactRow && (
            <span className="muted small">
              อัปเดตล่าสุด{" "}
              {new Date(contactRow.updated_at).toLocaleString("th-TH")}
            </span>
          )}
        </div>
        <p className="muted small section-hint">
          อีเมล โทร และ Line ที่แสดงบนหน้าเว็บ
        </p>
        <div className="form-stack">
          <label>
            อีเมล
            <input
              type="email"
              value={contact.email}
              onChange={(e) =>
                setContact((s) => ({ ...s, email: e.target.value }))
              }
            />
          </label>
          <label>
            เบอร์โทรศัพท์
            <input
              type="text"
              value={contact.phone}
              onChange={(e) =>
                setContact((s) => ({ ...s, phone: e.target.value }))
              }
            />
          </label>
          <label>
            Line ID
            <input
              type="text"
              value={contact.lineId}
              onChange={(e) =>
                setContact((s) => ({ ...s, lineId: e.target.value }))
              }
            />
          </label>
        </div>
        <button
          type="button"
          disabled={saving === "contact"}
          onClick={() =>
            void saveKey("contact", {
              email: contact.email.trim(),
              phone: contact.phone.trim(),
              lineId: contact.lineId.trim(),
            })
          }
        >
          {saving === "contact" ? "กำลังบันทึก…" : "บันทึกข้อมูลติดต่อ"}
        </button>
      </section>

      <section className="block site-section">
        <div className="block-head">
          <span className="key">ท้ายหน้า (Footer)</span>
          {footerRow && (
            <span className="muted small">
              อัปเดตล่าสุด{" "}
              {new Date(footerRow.updated_at).toLocaleString("th-TH")}
            </span>
          )}
        </div>
        <p className="muted small section-hint">ข้อความลิขสิทธิ์หรือบรรทัดล่างสุด</p>
        <div className="form-stack">
          <label>
            ข้อความ
            <textarea
              rows={3}
              value={footer.copy}
              onChange={(e) =>
                setFooter({ copy: e.target.value })
              }
            />
          </label>
        </div>
        <button
          type="button"
          disabled={saving === "footer"}
          onClick={() =>
            void saveKey("footer", { copy: footer.copy.trim() })
          }
        >
          {saving === "footer" ? "กำลังบันทึก…" : "บันทึกท้ายหน้า"}
        </button>
      </section>

      {extraKeys.length > 0 && (
        <details className="block site-advanced">
          <summary>บล็อกเพิ่มเติม (ขั้นสูง — แก้เป็น JSON)</summary>
          <p className="muted small">
            ถ้ามี key พิเศษในฐานข้อมูล จะแสดงด้านล่าง
          </p>
          {extraKeys.map((key) => {
            const r = rows.find((x) => x.key === key)!;
            return (
              <div key={key} className="site-section inner">
                <div className="block-head">
                  <span className="key">{key}</span>
                  <span className="muted small">
                    {new Date(r.updated_at).toLocaleString("th-TH")}
                  </span>
                </div>
                <textarea
                  rows={8}
                  value={extraDrafts[key] ?? ""}
                  onChange={(e) =>
                    setExtraDrafts((d) => ({ ...d, [key]: e.target.value }))
                  }
                  spellCheck={false}
                />
                <button
                  type="button"
                  disabled={saving === key}
                  onClick={() => void saveExtra(key)}
                >
                  {saving === key ? "กำลังบันทึก…" : `บันทึก ${key}`}
                </button>
              </div>
            );
          })}
        </details>
      )}
    </div>
  );
}
