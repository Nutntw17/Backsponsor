import Database from "better-sqlite3";

export interface Reply {
  id: number;
  registration_id: number;
  reply: string;
  created_at: string;
}

export class ReplyService {
  constructor(private db: Database.Database) {}

  async create(registrationId: number, reply: string): Promise<Reply> {
    const info = this.db.prepare(
      `INSERT INTO replies (registration_id, reply) VALUES (?, ?)`
    ).run(registrationId, reply);
    
    return this.db.prepare("SELECT * FROM replies WHERE id = ?").get(info.lastInsertRowid) as Reply;
  }

  async findByRegistrationId(registrationId: number): Promise<Reply[]> {
    return this.db.prepare(
      `SELECT * FROM replies WHERE registration_id = ? ORDER BY created_at ASC`
    ).all(registrationId) as Reply[];
  }
}
