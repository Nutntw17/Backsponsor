import Database from "better-sqlite3";

export interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  location: string;
  image_url: string | null;
  packages: any | null; // Added JSON packages support
  created_at: string;
}

export interface CreateEventInput {
  title: string;
  description: string;
  date: string;
  location: string;
  image_url?: string;
  packages?: any; // Added packages
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  date?: string;
  location?: string;
  image_url?: string;
  packages?: any; // Added packages
}

export class EventService {
  private statements: {
    findAll: Database.Statement;
    findById: Database.Statement;
    create: Database.Statement;
    update: Database.Statement;
    delete: Database.Statement;
  };

  constructor(private db: Database.Database) {
    this.statements = {
      findAll: this.db.prepare("SELECT * FROM events ORDER BY date DESC"),
      findById: this.db.prepare("SELECT * FROM events WHERE id = ?"),
      create: this.db.prepare(
        `INSERT INTO events (title, description, date, location, image_url, packages) VALUES (?, ?, ?, ?, ?, ?)`
      ),
      update: this.db.prepare(
        `UPDATE events SET title = ?, description = ?, date = ?, location = ?, image_url = ?, packages = ? WHERE id = ?`
      ),
      delete: this.db.prepare("DELETE FROM events WHERE id = ?")
    };
  }

  private parsePackages(packagesStr: any): any {
    if (typeof packagesStr === "string") {
      try {
        return JSON.parse(packagesStr);
      } catch {
        return null;
      }
    }
    return packagesStr;
  }

  async findAll(): Promise<Event[]> {
    const rows = this.statements.findAll.all() as Event[];
    return rows.map(r => ({ ...r, packages: this.parsePackages(r.packages) }));
  }

  async findById(id: number): Promise<Event | null> {
    const row = this.statements.findById.get(id) as Event | undefined;
    if (row) {
        return { ...row, packages: this.parsePackages(row.packages) };
    }
    return null;
  }

  async create(input: CreateEventInput): Promise<Event> {
    const info = this.statements.create.run(
      input.title,
      input.description,
      input.date,
      input.location,
      input.image_url || null,
      input.packages ? JSON.stringify(input.packages) : null
    );
    return this.findById(info.lastInsertRowid as number) as Promise<Event>;
  }

  async update(id: number, input: UpdateEventInput): Promise<Event | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updated = {
      title: input.title ?? existing.title,
      description: input.description ?? existing.description,
      date: input.date ?? existing.date,
      location: input.location ?? existing.location,
      image_url: input.image_url !== undefined ? input.image_url : existing.image_url,
      packages: input.packages !== undefined ? (input.packages ? JSON.stringify(input.packages) : null) : (existing.packages ? JSON.stringify(existing.packages) : null)
    };

    this.statements.update.run(
      updated.title,
      updated.description,
      updated.date,
      updated.location,
      updated.image_url,
      updated.packages,
      id
    );

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const info = this.statements.delete.run(id);
    return info.changes > 0;
  }
}
