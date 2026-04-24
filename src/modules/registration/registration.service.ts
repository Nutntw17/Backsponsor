import Database from "better-sqlite3";

export interface Registration {
  id: number;
  event_id: number;
  name: string;
  email: string;
  phone: string;
  company: string | null;
  package: string | null;
  budget: number | null;
  logo_url: string | null;
  message: string | null;
  status: "pending" | "contacted";
  created_at: string;
}

export interface CreateRegistrationInput {
  event_id: number;
  name: string;
  email: string;
  phone: string;
  company?: string;
  package?: string;
  budget?: number;
  logo_url?: string;
  message?: string;
}

export interface RegistrationWithEvent extends Registration {
  event_title: string;
}

export class RegistrationService {
  private statements: {
    checkEvent: Database.Statement;
    create: Database.Statement;
    findByEventId: Database.Statement;
    updateStatus: Database.Statement;
    findById: Database.Statement;
    findByIdWithEvent: Database.Statement;
    findPublicLookup: Database.Statement;
    getStats: Database.Statement;
    delete: Database.Statement;
  };

  constructor(private db: Database.Database) {
    this.statements = {
      checkEvent: this.db.prepare("SELECT id FROM events WHERE id = ?"),
      create: this.db.prepare(
        `INSERT INTO registrations (event_id, name, email, phone, company, package, budget, logo_url, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
      ),
      findByEventId: this.db.prepare(
        `SELECT r.*, e.title as event_title
         FROM registrations r
         JOIN events e ON e.id = r.event_id
         WHERE r.event_id = ?
         ORDER BY r.created_at DESC`
      ),
      updateStatus: this.db.prepare(`UPDATE registrations SET status = ? WHERE id = ?`),
      findById: this.db.prepare("SELECT * FROM registrations WHERE id = ?"),
      findByIdWithEvent: this.db.prepare(
        `SELECT r.*, e.title as event_title 
         FROM registrations r 
         JOIN events e ON e.id = r.event_id 
         WHERE r.id = ?`
      ),
      findPublicLookup: this.db.prepare(
        `SELECT r.*, e.title as event_title 
         FROM registrations r 
         JOIN events e ON e.id = r.event_id 
         WHERE r.id = ? AND r.email = ?`
      ),
      getStats: this.db.prepare(
        `SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) as contacted,
          SUM(CASE WHEN created_at >= date('now', '-7 days') THEN 1 ELSE 0 END) as recent_7d
         FROM registrations`
      ),
      delete: this.db.prepare("DELETE FROM registrations WHERE id = ?")
    };
  }

  async create(input: CreateRegistrationInput): Promise<Registration> {
    const eventCheck = this.statements.checkEvent.get(input.event_id) as { id: number } | undefined;
    
    if (!eventCheck) {
      throw new Error("Event not found");
    }

    const info = this.statements.create.run(
      input.event_id,
      input.name,
      input.email,
      input.phone,
      input.company || null,
      input.package || null,
      input.budget || null,
      input.logo_url || null,
      input.message || null
    );
    return this.findById(info.lastInsertRowid as number) as Promise<Registration>;
  }

  async findAll(options?: {
    q?: string;
    status?: string;
    event_id?: number;
    limit?: number;
    offset?: number;
  }): Promise<{ rows: RegistrationWithEvent[]; total: number }> {
    let sql = `SELECT r.*, e.title as event_title FROM registrations r JOIN events e ON e.id = r.event_id WHERE 1=1`;
    let countSql = `SELECT count(*) as total FROM registrations r WHERE 1=1`;
    const params: any[] = [];
    const countParams: any[] = [];

    if (options?.status) {
      sql += ` AND r.status = ?`;
      countSql += ` AND r.status = ?`;
      params.push(options.status);
      countParams.push(options.status);
    }
    
    if (options?.event_id) {
      sql += ` AND r.event_id = ?`;
      countSql += ` AND r.event_id = ?`;
      params.push(options.event_id);
      countParams.push(options.event_id);
    }
    
    if (options?.q) {
      sql += ` AND (r.name LIKE ? OR r.email LIKE ? OR r.phone LIKE ?)`;
      countSql += ` AND (r.name LIKE ? OR r.email LIKE ? OR r.phone LIKE ?)`;
      const q = `%${options.q}%`;
      params.push(q, q, q);
      countParams.push(q, q, q);
    }
    
    sql += ` ORDER BY r.created_at DESC`;
    
    if (options?.limit) {
      sql += ` LIMIT ?`;
      params.push(options.limit);
      if (options.offset) {
        sql += ` OFFSET ?`;
        params.push(options.offset);
      }
    }

    const rows = this.db.prepare(sql).all(...params) as RegistrationWithEvent[];
    const countRow = this.db.prepare(countSql).get(...countParams) as { total: number };
    return { rows, total: countRow.total };
  }

  async findByEventId(eventId: number): Promise<RegistrationWithEvent[]> {
    const rows = this.statements.findByEventId.all(eventId);
    return rows as RegistrationWithEvent[];
  }

  async updateStatus(
    id: number,
    status: "pending" | "contacted"
  ): Promise<Registration | null> {
    this.statements.updateStatus.run(status, id);
    return this.findById(id);
  }

  async findById(id: number): Promise<Registration | null> {
    const row = this.statements.findById.get(id);
    return (row as Registration) || null;
  }
  
  async findByIdWithEvent(id: number): Promise<RegistrationWithEvent | null> {
    const row = this.statements.findByIdWithEvent.get(id);
    return (row as RegistrationWithEvent) || null;
  }

  async findPublicLookup(id: number, email: string): Promise<RegistrationWithEvent | null> {
    const row = this.statements.findPublicLookup.get(id, email);
    return (row as RegistrationWithEvent) || null;
  }
  
  async getStats(): Promise<any> {
    return this.statements.getStats.get();
  }

  async delete(id: number): Promise<boolean> {
    const info = this.statements.delete.run(id);
    return info.changes > 0;
  }
}
