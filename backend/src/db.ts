import "dotenv/config";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env");
}

// Пул соединений: переиспользуем подключения к БД между запросами
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Простаивающее соединение может оборваться (например, перезапуск БД).
// Без обработчика pg кидает событие 'error', и процесс падает. Пул сам откроет новое соединение
pool.on("error", (err) => {
  console.error("PostgreSQL pool error:", err.message);
});
