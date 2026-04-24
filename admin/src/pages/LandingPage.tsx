import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import {
  landingPageDefault,
  type LandingPageContent,
} from "../../../shared/landing-default";

type Row = { key: string; value: Record<string, unknown>; updated_at: string };

function normalizeLanding(v: unknown): LandingPageContent {
  const patch =
    typeof v === "object" && v !== null ? (v as Partial<LandingPageContent>) : {};
  const d = landingPageDefault;
  return {
    ...d,
    ...patch,
    aboutParagraphs:
      patch.aboutParagraphs?.length ? patch.aboutParagraphs : d.aboutParagraphs,
    stats: patch.stats?.length ? patch.stats : d.stats,
    packages: patch.packages?.length ? patch.packages : d.packages,
    timeline: patch.timeline?.length ? patch.timeline : d.timeline,
    sponsorLogos:
      patch.sponsorLogos?.length ? patch.sponsorLogos : d.sponsorLogos,
    gallerySlides:
      patch.gallerySlides?.length ? patch.gallerySlides : d.gallerySlides,
    benefitAccordions:
      patch.benefitAccordions?.length
        ? patch.benefitAccordions
        : d.benefitAccordions,
    jobFairBullets:
      patch.jobFairBullets?.length ? patch.jobFairBullets : d.jobFairBullets,
  };
}

export default function LandingPage() {
  const [l, setL] = useState<LandingPageContent>(landingPageDefault);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setErr("");
    setLoading(true);
    const res = await api<Row[]>("/site");
    if (!res.success || !res.data) {
      setErr(res.message || "โหลดไม่สำเร็จ");
      setLoading(false);
      return;
    }
    const row = res.data.find((r) => r.key === "landing");
    if (row) {
      setL(normalizeLanding(row.value));
      setUpdatedAt(row.updated_at);
    } else {
      setL(landingPageDefault);
      setUpdatedAt(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setMsg("");
    setErr("");
    setSaving(true);
    const res = await api<Row>("/site/landing", {
      method: "PUT",
      body: JSON.stringify({ value: l as unknown as Record<string, unknown> }),
    });
    setSaving(false);
    if (!res.success) {
      setErr(res.message || "บันทึกไม่สำเร็จ");
      return;
    }
    setMsg("บันทึกหน้า Landing แล้ว — หน้าบ้านใช้ค่าใน GET /site/public → landing");
    void load();
  }

  if (loading) {
    return <p className="muted">กำลังโหลด…</p>;
  }

  return (
    <div className="page landing-editor">
      <header className="page-header">
        <h2>หน้า Landing / งาน</h2>
        <p className="lead">
          แบ่งเป็นหัวข้อด้านล่าง เปิดแต่ละหัวข้อเพื่อแก้ — เสร็จแล้วกดปุ่มบันทึกด้านล่างสุดครั้งเดียว
          หน้าบ้านใช้ <code>GET /site/public</code> → <code>landing</code>
        </p>
        {updatedAt && (
          <p className="muted small">
            บันทึกล่าสุด {new Date(updatedAt).toLocaleString("th-TH")}
          </p>
        )}
      </header>
      {err && <p className="error">{err}</p>}
      {msg && <p className="ok">{msg}</p>}

      <details open className="block site-section">
        <summary className="landing-summary">ส่วนหัว (Hero)</summary>
        <div className="form-stack">
          <label>
            URL รูปแบนเนอร์ใหญ่ (ถ้าว่าง หน้าบ้านอาจใช้รูปจากกิจกรรมแทน)
            <input
              value={l.heroBannerUrl}
              onChange={(e) =>
                setL((s) => ({ ...s, heroBannerUrl: e.target.value }))
              }
              placeholder="https://... หรือ /uploads/xxx.png"
            />
          </label>
          <label>
            แถบสถานะ (badge)
            <input
              value={l.badge}
              onChange={(e) => setL((s) => ({ ...s, badge: e.target.value }))}
            />
          </label>
          <label>
            หัวข้อหลัก
            <input
              value={l.title}
              onChange={(e) => setL((s) => ({ ...s, title: e.target.value }))}
            />
          </label>
          <label>
            ชิปวันที่ / เวลา
            <input
              value={l.chipDate}
              onChange={(e) =>
                setL((s) => ({ ...s, chipDate: e.target.value }))
              }
            />
          </label>
          <label>
            ชิปสถานที่
            <input
              value={l.chipLocation}
              onChange={(e) =>
                setL((s) => ({ ...s, chipLocation: e.target.value }))
              }
            />
          </label>
          <label>
            ชิปเวลาปิดรับ / ดีดไลน์
            <input
              value={l.chipDeadline}
              onChange={(e) =>
                setL((s) => ({ ...s, chipDeadline: e.target.value }))
              }
            />
          </label>
          <label>
            ปุ่มหลัก (CTA)
            <input
              value={l.ctaPrimary}
              onChange={(e) =>
                setL((s) => ({ ...s, ctaPrimary: e.target.value }))
              }
            />
          </label>
          <label>
            ปุ่มรอง
            <input
              value={l.ctaSecondary}
              onChange={(e) =>
                setL((s) => ({ ...s, ctaSecondary: e.target.value }))
              }
            />
          </label>
          <label>
            เป้าหมาย countdown (ISO เวลา)
            <input
              value={l.countdownTarget}
              onChange={(e) =>
                setL((s) => ({ ...s, countdownTarget: e.target.value }))
              }
            />
          </label>
        </div>
      </details>

      <details className="block site-section">
        <summary className="landing-summary">เกี่ยวกับงาน</summary>
        <div className="form-stack">
          <label>
            หัวข้อหมวด
            <input
              value={l.aboutHeading}
              onChange={(e) =>
                setL((s) => ({ ...s, aboutHeading: e.target.value }))
              }
            />
          </label>
          <label>
            ผู้จัด
            <input
              value={l.aboutOrganizer}
              onChange={(e) =>
                setL((s) => ({ ...s, aboutOrganizer: e.target.value }))
              }
            />
          </label>
          <label>
            ย่อหน้า (ทีละบรรทัด)
            <textarea
              rows={5}
              value={l.aboutParagraphs.join("\n")}
              onChange={(e) =>
                setL((s) => ({
                  ...s,
                  aboutParagraphs: e.target.value
                    .split("\n")
                    .map((x) => x.trim())
                    .filter(Boolean),
                }))
              }
            />
          </label>
        </div>
      </details>

      <details className="block site-section">
        <summary className="landing-summary">ตัวเลข & Job Fair</summary>
        <p className="muted small section-hint">สถิติ 3 ช่อง</p>
        {l.stats.map((st, i) => (
          <div key={i} className="inline-pair">
            <input
              placeholder="ตัวเลข"
              value={st.value}
              onChange={(e) => {
                const next = [...l.stats];
                next[i] = { ...next[i], value: e.target.value };
                setL((s) => ({ ...s, stats: next }));
              }}
            />
            <input
              placeholder="คำอธิบาย"
              value={st.label}
              onChange={(e) => {
                const next = [...l.stats];
                next[i] = { ...next[i], label: e.target.value };
                setL((s) => ({ ...s, stats: next }));
              }}
            />
          </div>
        ))}
        <label>
          คำอธิบาย Job Fair
          <textarea
            rows={3}
            value={l.jobFairIntro}
            onChange={(e) =>
              setL((s) => ({ ...s, jobFairIntro: e.target.value }))
            }
          />
        </label>
        <label>
          รายการ bullet (ทีละบรรทัด)
          <textarea
            rows={4}
            value={l.jobFairBullets.join("\n")}
            onChange={(e) =>
              setL((s) => ({
                ...s,
                jobFairBullets: e.target.value
                  .split("\n")
                  .map((x) => x.trim())
                  .filter(Boolean),
              }))
            }
          />
        </label>
      </details>

      <details className="block site-section">
        <summary className="landing-summary">แพ็กเกจ</summary>
        <div className="form-stack">
          <label>
            หัวข้อด้านบน
            <input
              value={l.packagesHeading}
              onChange={(e) =>
                setL((s) => ({ ...s, packagesHeading: e.target.value }))
              }
            />
          </label>
          <label>
            คำอธิบายยาว
            <textarea
              rows={3}
              value={l.packagesIntro}
              onChange={(e) =>
                setL((s) => ({ ...s, packagesIntro: e.target.value }))
              }
            />
          </label>
        </div>
        {l.packages.map((pkg, pi) => (
          <div key={pi} className="package-card">
            <h4>แพ็กเกจ {pi + 1}</h4>
            <div className="form-stack">
              <label>
                รหัส (เช่น STANDARD)
                <input
                  value={pkg.name}
                  onChange={(e) => {
                    const next = [...l.packages];
                    next[pi] = { ...next[pi], name: e.target.value };
                    setL((s) => ({ ...s, packages: next }));
                  }}
                />
              </label>
              <label>
                ชื่อแพ็กเกจ
                <input
                  value={pkg.title}
                  onChange={(e) => {
                    const next = [...l.packages];
                    next[pi] = { ...next[pi], title: e.target.value };
                    setL((s) => ({ ...s, packages: next }));
                  }}
                />
              </label>
              <label>
                ราคา / สกุลเงิน
                <div className="inline-pair">
                  <input
                    value={pkg.price}
                    onChange={(e) => {
                      const next = [...l.packages];
                      next[pi] = { ...next[pi], price: e.target.value };
                      setL((s) => ({ ...s, packages: next }));
                    }}
                  />
                  <input
                    value={pkg.currency}
                    onChange={(e) => {
                      const next = [...l.packages];
                      next[pi] = { ...next[pi], currency: e.target.value };
                      setL((s) => ({ ...s, packages: next }));
                    }}
                  />
                </div>
              </label>
              <label>
                แถบเหลือง (badge)
                <input
                  value={pkg.badge}
                  onChange={(e) => {
                    const next = [...l.packages];
                    next[pi] = { ...next[pi], badge: e.target.value };
                    setL((s) => ({ ...s, packages: next }));
                  }}
                />
              </label>
              <label>
                รายการรายละเอียด (ทีละบรรทัด)
                <textarea
                  rows={5}
                  value={pkg.features.join("\n")}
                  onChange={(e) => {
                    const next = [...l.packages];
                    next[pi] = {
                      ...next[pi],
                      features: e.target.value
                        .split("\n")
                        .map((x) => x.trim())
                        .filter(Boolean),
                    };
                    setL((s) => ({ ...s, packages: next }));
                  }}
                />
              </label>
              <label>
                ข้อความปุ่ม
                <input
                  value={pkg.cta}
                  onChange={(e) => {
                    const next = [...l.packages];
                    next[pi] = { ...next[pi], cta: e.target.value };
                    setL((s) => ({ ...s, packages: next }));
                  }}
                />
              </label>
            </div>
            </div>
        ))}
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            setL((s) => ({
              ...s,
              packages: [
                ...s.packages,
                {
                  name: "NEW",
                  title: "แพ็กเกจใหม่",
                  price: "0",
                  currency: "THB",
                  badge: "",
                  features: [],
                  cta: "สมัคร",
                },
              ],
            }))
          }
        >
          + เพิ่มแพ็กเกจ
        </button>
        {l.packages.length > 1 && (
          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              setL((s) => ({
                ...s,
                packages: s.packages.slice(0, -1),
              }))
            }
          >
            ลบแพ็กเกจสุดท้าย
          </button>
        )}
      </details>

      <details className="block site-section">
        <summary className="landing-summary">ประโยชน์สำหรับผู้สนับสนุน</summary>
        <div className="form-stack">
          <label>
            หัวข้อย่อย
            <input
              value={l.benefitsSubtitle}
              onChange={(e) =>
                setL((s) => ({ ...s, benefitsSubtitle: e.target.value }))
              }
            />
          </label>
          <label>
            หัวข้อหลัก
            <input
              value={l.benefitsHeading}
              onChange={(e) =>
                setL((s) => ({ ...s, benefitsHeading: e.target.value }))
              }
            />
          </label>
          <label>
            ย่อหน้า
            <textarea
              rows={3}
              value={l.benefitsParagraph}
              onChange={(e) =>
                setL((s) => ({ ...s, benefitsParagraph: e.target.value }))
              }
            />
          </label>
          <label>
            รายการ accordion (ทีละบรรทัด)
            <textarea
              rows={5}
              value={l.benefitAccordions.map((x) => x.title).join("\n")}
              onChange={(e) =>
                setL((s) => ({
                  ...s,
                  benefitAccordions: e.target.value
                    .split("\n")
                    .map((x) => x.trim())
                    .filter(Boolean)
                    .map((title) => ({ title })),
                }))
              }
            />
          </label>
        </div>
      </details>

      <details className="block site-section">
        <summary className="landing-summary">ผู้สนับสนุน (โลโก้)</summary>
        <label>
          หัวข้อหมวด
          <input
            value={l.sponsorsHeading}
            onChange={(e) =>
              setL((s) => ({ ...s, sponsorsHeading: e.target.value }))
            }
          />
        </label>
        <label>
          URL รูปโลโก้ (ทีละบรรทัด — อัปโหลดไฟล์แล้วใส่ลิงก์จาก /uploads/...)
          <textarea
            rows={5}
            value={l.sponsorLogos.join("\n")}
            onChange={(e) =>
              setL((s) => ({
                ...s,
                sponsorLogos: e.target.value
                  .split("\n")
                  .map((x) => x.trim())
                  .filter(Boolean),
              }))
            }
          />
        </label>
      </details>

      <details className="block site-section">
        <summary className="landing-summary">ไทม์ไลน์</summary>
        <label>
          หัวข้อหมวด
          <input
            value={l.timelineHeading}
            onChange={(e) =>
              setL((s) => ({ ...s, timelineHeading: e.target.value }))
            }
          />
        </label>
        {l.timeline.map((t, ti) => (
          <div key={ti} className="timeline-row">
            <input
              placeholder="ช่วงเวลา (เช่น MAR 2026)"
              value={t.period}
              onChange={(e) => {
                const next = [...l.timeline];
                next[ti] = { ...next[ti], period: e.target.value };
                setL((s) => ({ ...s, timeline: next }));
              }}
            />
            <input
              placeholder="หัวข้อ"
              value={t.title}
              onChange={(e) => {
                const next = [...l.timeline];
                next[ti] = { ...next[ti], title: e.target.value };
                setL((s) => ({ ...s, timeline: next }));
              }}
            />
            <input
              placeholder="รายละเอียด"
              value={t.subtitle}
              onChange={(e) => {
                const next = [...l.timeline];
                next[ti] = { ...next[ti], subtitle: e.target.value };
                setL((s) => ({ ...s, timeline: next }));
              }}
            />
            <label className="inline-check">
              <input
                type="checkbox"
                checked={Boolean(t.highlight)}
                onChange={(e) => {
                  const next = [...l.timeline];
                  next[ti] = {
                    ...next[ti],
                    highlight: e.target.checked,
                  };
                  setL((s) => ({ ...s, timeline: next }));
                }}
              />
              เน้น (highlight)
            </label>
          </div>
        ))}
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            setL((s) => ({
              ...s,
              timeline: [
                ...s.timeline,
                {
                  period: "",
                  title: "",
                  subtitle: "",
                },
              ],
            }))
          }
        >
          + เพิ่มช่วงไทม์ไลน์
        </button>
      </details>

      <details className="block site-section">
        <summary className="landing-summary">แกลเลอรี่ภาพ</summary>
        <div className="form-stack">
          <label>
            หัวข้อย่อย
            <input
              value={l.gallerySubtitle}
              onChange={(e) =>
                setL((s) => ({ ...s, gallerySubtitle: e.target.value }))
              }
            />
          </label>
          <label>
            หัวข้อหลัก
            <input
              value={l.galleryHeading}
              onChange={(e) =>
                setL((s) => ({ ...s, galleryHeading: e.target.value }))
              }
            />
          </label>
        </div>
        {l.gallerySlides.map((g, gi) => (
          <div key={gi} className="package-card">
            <h4>สไลด์ {gi + 1}</h4>
            <div className="form-stack">
              <label>
                คำบรรยาย (caption)
                <input
                  value={g.caption}
                  onChange={(e) => {
                    const next = [...l.gallerySlides];
                    next[gi] = { ...next[gi], caption: e.target.value };
                    setL((s) => ({ ...s, gallerySlides: next }));
                  }}
                />
              </label>
              <label>
                ข้อความรอง
                <input
                  value={g.sub}
                  onChange={(e) => {
                    const next = [...l.gallerySlides];
                    next[gi] = { ...next[gi], sub: e.target.value };
                    setL((s) => ({ ...s, gallerySlides: next }));
                  }}
                />
              </label>
              <label>
                URL รูป
                <input
                  value={g.imageUrl}
                  onChange={(e) => {
                    const next = [...l.gallerySlides];
                    next[gi] = { ...next[gi], imageUrl: e.target.value };
                    setL((s) => ({ ...s, gallerySlides: next }));
                  }}
                />
              </label>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn-secondary"
          onClick={() =>
            setL((s) => ({
              ...s,
              gallerySlides: [
                ...s.gallerySlides,
                { caption: "", sub: "", imageUrl: "" },
              ],
            }))
          }
        >
          + เพิ่มสไลด์
        </button>
      </details>

      <div className="landing-save-bar">
        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
        >
          {saving ? "กำลังบันทึก…" : "บันทึกหน้า Landing ทั้งหมด"}
        </button>
      </div>
    </div>
  );
}
