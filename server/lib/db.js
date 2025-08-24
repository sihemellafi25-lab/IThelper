import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcrypt';

const dbPath = path.join(process.cwd(), 'server', 'db', 'database.sqlite');
export const db = new Database(dbPath);

export function runMigrations() {
  const migDir = path.join(process.cwd(), 'server', 'db', 'migrations');
  const files = fs.readdirSync(migDir).sort();
  for (const f of files) {
    const sql = fs.readFileSync(path.join(migDir, f), 'utf8');
    db.exec(sql);
  }
  
  // Hash seed passwords
  const users = db.prepare("SELECT * FROM users WHERE password_hash = 'TO_BE_HASHED'").all();
  const updatePassword = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');
  
  for (const user of users) {
    const hashedPassword = bcrypt.hashSync('password123', 10);
    updatePassword.run(hashedPassword, user.id);
  }
}
