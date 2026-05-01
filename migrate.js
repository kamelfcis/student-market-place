/**
 * Runs sql/schema.sql against MySQL so all tables appear in phpMyAdmin.
 * Usage: npm run migrate
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

async function migrate() {
  const sqlPath = path.join(__dirname, "sql", "schema.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log("Migration OK: database `marketplace` and all tables are ready.");
    console.log("Refresh phpMyAdmin → select database `marketplace` → you should see 8 tables.");
  } finally {
    await connection.end();
  }
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  if (err.code === "ECONNREFUSED") {
    console.error("Hint: Start MySQL (e.g. XAMPP → Start MySQL).");
  }
  process.exit(1);
});
