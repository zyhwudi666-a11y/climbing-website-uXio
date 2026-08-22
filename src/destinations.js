import { getPool } from "./routeRequests.js";

export async function searchDestinations({ query, database } = {}) {
  const db = database ?? await getPool();
  const keyword = `%${query}%`;
  const [rows] = await db.execute(
    `SELECT p.id AS peak_id, p.name AS peak_name,
            r.id AS route_id, r.name AS route_name, r.difficulty_level,
            r.distance_label, r.elevation_gain_label, r.duration_label
       FROM (
         SELECT p.id
           FROM peaks p
          WHERE p.name LIKE ? OR COALESCE(p.aliases, '') LIKE ?
             OR EXISTS (SELECT 1 FROM routes r WHERE r.peak_id = p.id AND r.name LIKE ?)
          ORDER BY p.id
          LIMIT 10
       ) matched
       JOIN peaks p ON p.id = matched.id
       LEFT JOIN routes r ON r.peak_id = p.id
      ORDER BY p.id, r.id`,
    [keyword, keyword, keyword],
  );

  const peaks = new Map();
  for (const row of rows) {
    if (!peaks.has(row.peak_id)) peaks.set(row.peak_id, { id: row.peak_id, name: row.peak_name, routes: [] });
    if (row.route_id) peaks.get(row.peak_id).routes.push({
      id: row.route_id,
      name: row.route_name,
      difficulty: row.difficulty_level,
      distance: row.distance_label,
      elevationGain: row.elevation_gain_label,
      duration: row.duration_label,
    });
  }
  return [...peaks.values()];
}
