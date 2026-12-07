import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pool } from "./db";

// Применяем все .sql файлы из папки migrations по порядку имён
async function migrate() {
  const dir = join(__dirname, "..", "migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();

  for (const file of files) {
    const sql = readFileSync(join(dir, file), "utf8");
    await pool.query(sql);
    console.log(`Applied ${file}`);
  }
}

migrate()
  .catch((err) => {
    console.error("Migration failed:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
