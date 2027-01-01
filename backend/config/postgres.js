const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.warn("⚠️ DATABASE_URL is not set. Learn PostgreSQL features disabled.");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL
    ? { rejectUnauthorized: false }
    : false,
});

pool.on("error", (error) => {
  console.error("PostgreSQL pool error:", error.message);
});

async function testPostgresConnection() {
  const result = await pool.query(
    "SELECT current_database() AS database, NOW() AS server_time"
  );
  return result.rows[0];
}

module.exports = {
  pool,
  testPostgresConnection,
};