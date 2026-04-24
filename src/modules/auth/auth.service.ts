import Database from "better-sqlite3";
import { comparePassword } from "../../utils/hash";

export class AuthService {
  private statements: {
    getUserByEmail: Database.Statement;
  };

  constructor(private db: Database.Database) {
    this.statements = {
      getUserByEmail: this.db.prepare(
        "SELECT id, email, password FROM users WHERE email = ?"
      )
    };
  }

  async login(email: string, password: string) {
    const user = this.statements.getUserByEmail.get(email) as { id: number, email: string, password: string } | undefined;

    if (!user) {
      return null;
    }

    const isValid = await comparePassword(password, user.password);

    if (!isValid) {
      return null;
    }

    return { id: user.id, email: user.email };
  }
}
