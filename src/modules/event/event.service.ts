import Database from "better-sqlite3";

export interface LocalizedString {
  th: string;
  en: string;
}

export interface LocalizedStringArray {
  th: string[];
  en: string[];
}

export interface Event {
  id: number;
  title: LocalizedString;
  date: LocalizedString;
  location: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  image_url: string | null;
  boothPrice: number;
  deadline: LocalizedString;
  tags: LocalizedStringArray;
  remainingSeats: number;
  totalSeats: number;
  created_at: string;
}

export interface CreateEventInput {
  title: LocalizedString;
  date: LocalizedString;
  location: LocalizedString;
  shortDescription: LocalizedString;
  longDescription: LocalizedString;
  image_url?: string;
  boothPrice: number;
  deadline: LocalizedString;
  tags: LocalizedStringArray;
  remainingSeats: number;
  totalSeats: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;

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
      findAll: this.db.prepare("SELECT * FROM events ORDER BY id ASC"),
      findById: this.db.prepare("SELECT * FROM events WHERE id = ?"),
      create: this.db.prepare(
        `INSERT INTO events (title, date, location, shortDescription, longDescription, image_url, boothPrice, deadline, tags, remainingSeats, totalSeats) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ),
      update: this.db.prepare(
        `UPDATE events SET title = ?, date = ?, location = ?, shortDescription = ?, longDescription = ?, image_url = ?, boothPrice = ?, deadline = ?, tags = ?, remainingSeats = ?, totalSeats = ? WHERE id = ?`
      ),
      delete: this.db.prepare("DELETE FROM events WHERE id = ?")
    };
  }

  private parseJson(str: any, defaultVal: any = {}): any {
    if (typeof str === "string") {
      try {
        return JSON.parse(str);
      } catch {
        return defaultVal;
      }
    }
    return str || defaultVal;
  }

  private mapRowToEvent(row: any): Event {
    return {
      ...row,
      title: this.parseJson(row.title),
      date: this.parseJson(row.date),
      location: this.parseJson(row.location),
      shortDescription: this.parseJson(row.shortDescription),
      longDescription: this.parseJson(row.longDescription),
      deadline: this.parseJson(row.deadline),
      tags: this.parseJson(row.tags, { th: [], en: [] }),
    };
  }

  async findAll(): Promise<Event[]> {
    const rows = this.statements.findAll.all() as any[];
    return rows.map(r => this.mapRowToEvent(r));
  }

  async findById(id: number): Promise<Event | null> {
    const row = this.statements.findById.get(id) as any | undefined;
    if (row) {
        return this.mapRowToEvent(row);
    }
    return null;
  }

  async create(input: CreateEventInput): Promise<Event> {
    const info = this.statements.create.run(
      JSON.stringify(input.title),
      JSON.stringify(input.date),
      JSON.stringify(input.location),
      JSON.stringify(input.shortDescription),
      JSON.stringify(input.longDescription),
      input.image_url || null,
      input.boothPrice,
      JSON.stringify(input.deadline),
      JSON.stringify(input.tags),
      input.remainingSeats,
      input.totalSeats
    );
    return this.findById(info.lastInsertRowid as number) as Promise<Event>;
  }

  async update(id: number, input: UpdateEventInput): Promise<Event | null> {
    const existing = await this.findById(id);
    if (!existing) return null;

    const updated = {
      title: input.title ? JSON.stringify(input.title) : JSON.stringify(existing.title),
      date: input.date ? JSON.stringify(input.date) : JSON.stringify(existing.date),
      location: input.location ? JSON.stringify(input.location) : JSON.stringify(existing.location),
      shortDescription: input.shortDescription ? JSON.stringify(input.shortDescription) : JSON.stringify(existing.shortDescription),
      longDescription: input.longDescription ? JSON.stringify(input.longDescription) : JSON.stringify(existing.longDescription),
      image_url: input.image_url !== undefined ? input.image_url : existing.image_url,
      boothPrice: input.boothPrice !== undefined ? input.boothPrice : existing.boothPrice,
      deadline: input.deadline ? JSON.stringify(input.deadline) : JSON.stringify(existing.deadline),
      tags: input.tags ? JSON.stringify(input.tags) : JSON.stringify(existing.tags),
      remainingSeats: input.remainingSeats !== undefined ? input.remainingSeats : existing.remainingSeats,
      totalSeats: input.totalSeats !== undefined ? input.totalSeats : existing.totalSeats,
    };

    this.statements.update.run(
      updated.title,
      updated.date,
      updated.location,
      updated.shortDescription,
      updated.longDescription,
      updated.image_url,
      updated.boothPrice,
      updated.deadline,
      updated.tags,
      updated.remainingSeats,
      updated.totalSeats,
      id
    );

    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const info = this.statements.delete.run(id);
    return info.changes > 0;
  }
}
