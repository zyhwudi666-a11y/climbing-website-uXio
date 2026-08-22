let pool;

export async function getPool() {
  if (pool) return pool;

  const required = ["DB_HOST", "DB_USER", "DB_NAME"];
  if (required.some((name) => !process.env[name])) {
    throw new Error("MySQL is not configured");
  }

  const mysql = await import("mysql2/promise");
  pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME,
    connectionLimit: 5,
  });
  return pool;
}

export async function saveRouteRequest({ mountainName, description, contact }, injectedDatabase) {
  const database = injectedDatabase ?? await getPool();
  const [result] = await database.execute(
    "INSERT INTO route_requests (mountain_name, description, contact, status) VALUES (?, ?, ?, 'pending')",
    [mountainName, description || null, contact || null],
  );
  return { id: result.insertId };
}
