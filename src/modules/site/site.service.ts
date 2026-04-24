import { Pool } from "pg";

export interface SiteSettingRow {
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export class SiteService {
  constructor(private db: Pool) {}

  async getPublicMap(): Promise<Record<string, Record<string, unknown>>> {
    const result = await this.db.query<{
      key: string;
      value: Record<string, unknown>;
    }>("SELECT key, value FROM site_settings ORDER BY key");
    const out: Record<string, Record<string, unknown>> = {};
    for (const row of result.rows) {
      out[row.key] = row.value ?? {};
    }
    return out;
  }

  async getAll(): Promise<SiteSettingRow[]> {
    const result = await this.db.query<SiteSettingRow>(
      "SELECT key, value, updated_at FROM site_settings ORDER BY key"
    );
    return result.rows;
  }

  async upsert(
    key: string,
    value: Record<string, unknown>
  ): Promise<SiteSettingRow> {
    const result = await this.db.query<SiteSettingRow>(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE
       SET value = EXCLUDED.value, updated_at = NOW()
       RETURNING key, value, updated_at`,
      [key, JSON.stringify(value)]
    );
    return result.rows[0];
  }
}
