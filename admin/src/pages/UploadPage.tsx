import { useState } from "react";
import type { FormEvent } from "react";
import { getToken } from "../api";

type UploadResult = {
  url: string;
  filename: string;
};

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) {
      setErr("กรุณาเลือกไฟล์");
      return;
    }
    setErr("");
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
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
        data?: UploadResult;
      };
      if (!body.success || !body.data) {
        setErr(body.message || "อัปโหลดไม่สำเร็จ");
        setLoading(false);
        return;
      }
      setResult(body.data);
    } catch {
      setErr("อัปโหลดไม่สำเร็จ");
    }
    setLoading(false);
  }

  return (
    <div className="page">
      <header className="page-header">
        <h2>อัปโหลดไฟล์รูป</h2>
        <p className="lead">อัปโหลดรูปแล้วคัดลอก URL ไปวางในหน้า Landing หรือรายละเอียดงาน</p>
      </header>
      <form className="form-stack block" onSubmit={onSubmit}>
        <label>
          เลือกไฟล์ (JPEG, PNG, GIF, WebP, SVG)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </label>
        {err && <p className="error">{err}</p>}
        <button type="submit" disabled={loading}>
          {loading ? "กำลังอัปโหลด..." : "อัปโหลด"}
        </button>
      </form>

      {result && (
        <div className="block">
          <div className="block-head">
            <div className="key">ผลลัพธ์</div>
          </div>
          <p>
            URL: <code>{result.url}</code>
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => void navigator.clipboard.writeText(result.url)}
          >
            คัดลอก URL
          </button>
        </div>
      )}
    </div>
  );
}
