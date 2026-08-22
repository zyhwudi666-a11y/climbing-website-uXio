# Destination Data API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build MySQL-backed destination search for the Hero and real missing-mountain submissions from the bottom form.

**Architecture:** One MySQL database stores normalized official destination data and a separate `route_requests` intake table. Express exposes a read-only destination search endpoint and a public request-creation endpoint; React renders search results inline and submits missing mountains without allowing public writes to official tables.

**Tech Stack:** Node.js ES modules, Express 5, React 19, Vite 7, MySQL 8, `mysql2/promise`, Node test runner.

**Spec:** `docs/superpowers/specs/2026-08-21-destination-data-design.md`

## Global Constraints

- Use the existing `climbing_website` MySQL database and `.env` connection variables.
- Never hard-code database credentials.
- Public frontend users may insert only into `route_requests`; official destination tables remain manually managed through DBeaver.
- Search returns at most 10 peaks and does not inline large GPS payloads.
- Empty search returns HTTP 400; database unavailability returns HTTP 503.
- Preserve all existing Hero animation, SplashCursor, navigation, image generation API, and scroll behavior.

---

### Task 1: MySQL Schema For Official Data And Requests

**Files:**
- Modify: `database/schema.sql`
- Create: `database/migrations/001_expand_route_requests.sql`
- Test: `test/database-schema.test.js`

**Interfaces:**
- Produces tables `peaks`, `routes`, `route_tracks`, `guides`, `users`, and `route_requests`.
- Produces indexed foreign keys consumed by `searchDestinations()` and `saveRouteRequest()`.

- [ ] **Step 1: Write the failing schema test**

```js
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const schema = fs.readFileSync(new URL("../database/schema.sql", import.meta.url), "utf8");

test("schema defines official destination and request tables", () => {
  for (const table of ["peaks", "routes", "route_tracks", "guides", "users", "route_requests"]) {
    assert.match(schema, new RegExp(`CREATE TABLE IF NOT EXISTS ${table}`));
  }
  assert.match(schema, /mountain_name VARCHAR\(120\) NOT NULL/);
  assert.match(schema, /FOREIGN KEY \(peak_id\) REFERENCES peaks\(id\)/);
  assert.match(schema, /FOREIGN KEY \(route_id\) REFERENCES routes\(id\)/);
});
```

- [ ] **Step 2: Run the schema test and verify failure**

Run: `node --test test/database-schema.test.js`

Expected: FAIL because the official tables and `mountain_name` do not exist.

- [ ] **Step 3: Replace the one-table schema with idempotent table definitions**

Use MySQL 8 types and constraints:

```sql
CREATE TABLE IF NOT EXISTS peaks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  aliases VARCHAR(255) NULL,
  region VARCHAR(160) NOT NULL,
  elevation_m INT UNSIGNED NULL,
  summary TEXT NULL,
  cover_image_url VARCHAR(500) NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_peaks_name (name),
  INDEX idx_peaks_region (region)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

Append these complete table definitions in foreign-key order:

```sql
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  display_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS routes (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  peak_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(160) NOT NULL,
  difficulty ENUM('beginner', 'intermediate', 'advanced') NOT NULL,
  distance_km DECIMAL(7,2) NULL,
  elevation_gain_m INT UNSIGNED NULL,
  duration_hours DECIMAL(6,2) NULL,
  summary TEXT NULL,
  status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_routes_peak_status (peak_id, status),
  INDEX idx_routes_name (name),
  CONSTRAINT fk_routes_peak FOREIGN KEY (peak_id) REFERENCES peaks(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS route_tracks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  route_id BIGINT UNSIGNED NOT NULL,
  format ENUM('gpx', 'geojson', 'kml') NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_route_tracks_route (route_id),
  CONSTRAINT fk_route_tracks_route FOREIGN KEY (route_id) REFERENCES routes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS guides (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  peak_id BIGINT UNSIGNED NOT NULL,
  route_id BIGINT UNSIGNED NULL,
  title VARCHAR(200) NOT NULL,
  summary VARCHAR(500) NULL,
  content LONGTEXT NULL,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_guides_peak_status (peak_id, status),
  INDEX idx_guides_route (route_id),
  CONSTRAINT fk_guides_peak FOREIGN KEY (peak_id) REFERENCES peaks(id),
  CONSTRAINT fk_guides_route FOREIGN KEY (route_id) REFERENCES routes(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS route_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  mountain_name VARCHAR(120) NOT NULL,
  description TEXT NULL,
  contact VARCHAR(255) NULL,
  status ENUM('pending', 'reviewed', 'added', 'rejected') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_route_requests_status_created (status, created_at),
  INDEX idx_route_requests_mountain_name (mountain_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

Create the one-time migration for an existing development table:

```sql
ALTER TABLE route_requests
  ADD COLUMN mountain_name VARCHAR(120) NULL AFTER id,
  ADD COLUMN contact VARCHAR(255) NULL AFTER description,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP AFTER created_at;

UPDATE route_requests
SET mountain_name = LEFT(COALESCE(NULLIF(TRIM(description), ''), '未命名目的地'), 120)
WHERE mountain_name IS NULL;

ALTER TABLE route_requests
  MODIFY mountain_name VARCHAR(120) NOT NULL,
  MODIFY description TEXT NULL,
  MODIFY status ENUM('pending', 'reviewed', 'added', 'rejected') NOT NULL DEFAULT 'pending',
  ADD INDEX idx_route_requests_status_created (status, created_at),
  ADD INDEX idx_route_requests_mountain_name (mountain_name);
```

Run this migration exactly once only when DBeaver shows the legacy table without `mountain_name`; fresh databases use only `schema.sql`.

- [ ] **Step 4: Run the schema test**

Run: `node --test test/database-schema.test.js`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add database/schema.sql database/migrations/001_expand_route_requests.sql test/database-schema.test.js
git commit -m "feat: define destination database schema"
```

### Task 2: Shared MySQL Pool And Destination Repository

**Files:**
- Create: `src/database.js`
- Create: `src/destinations.js`
- Modify: `src/routeRequests.js`
- Test: `test/destination-repository.test.js`
- Test: `test/route-request-repository.test.js`

**Interfaces:**
- Produces `getPool(): Promise<Pool>` in `src/database.js`.
- Produces `searchDestinations({ query, database }): Promise<Destination[]>`.
- Produces `saveRouteRequest({ mountainName, description, contact }, database?): Promise<{ id: number }>`.

- [ ] **Step 1: Write failing repository tests with injected fake databases**

```js
test("searchDestinations maps peak, route, track and guide rows", async () => {
  const database = { execute: async () => [[{
    peak_id: 1, peak_name: "四姑娘山", region: "四川省阿坝州", elevation_m: 6250,
    peak_summary: "高海拔山群", route_id: 8, route_name: "大峰南坡路线",
    difficulty: "intermediate", distance_km: "28.50", duration_hours: "16.00",
    track_id: 3, track_format: "gpx", track_url: "/tracks/3",
    guide_id: 5, guide_title: "大峰两日行程", guide_summary: "两日攀登安排"
  }]] };
  const results = await searchDestinations({ query: "四姑娘", database });
  assert.equal(results[0].routes[0].track.url, "/tracks/3");
  assert.equal(results[0].guides[0].title, "大峰两日行程");
});

test("saveRouteRequest binds the three public fields", async () => {
  const database = { execute: async (sql, values) => {
    assert.deepEqual(values, ["贡嘎山", "希望补充西南坡路线", "user@example.com"]);
    return [{ insertId: 42 }];
  }};
  assert.deepEqual(await saveRouteRequest({ mountainName: "贡嘎山", description: "希望补充西南坡路线", contact: "user@example.com" }, database), { id: 42 });
});
```

- [ ] **Step 2: Run repository tests and verify failure**

Run: `node --test test/destination-repository.test.js test/route-request-repository.test.js`

Expected: FAIL because the repository interfaces do not exist.

- [ ] **Step 3: Extract the existing lazy MySQL pool**

Move the environment validation and `mysql2/promise` lazy import into `src/database.js`. Keep `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `connectionLimit: 5`, and the current lazy initialization behavior.

- [ ] **Step 4: Implement parameterized destination search**

Use one bounded query with `LIKE ?`, active/approved/published status filters, `LIMIT 10`, and deterministic ordering. Aggregate duplicate joined rows into one peak object with de-duplicated `routes` and `guides`. Convert decimal strings to numbers and return `track: null` when absent.

- [ ] **Step 5: Update request persistence**

Use:

```js
await database.execute(
  "INSERT INTO route_requests (mountain_name, description, contact, status) VALUES (?, ?, ?, 'pending')",
  [mountainName, description || null, contact || null],
);
```

- [ ] **Step 6: Run repository tests**

Run: `node --test test/destination-repository.test.js test/route-request-repository.test.js`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/database.js src/destinations.js src/routeRequests.js test/destination-repository.test.js test/route-request-repository.test.js
git commit -m "feat: add MySQL destination repositories"
```

### Task 3: Express Search And Missing-Mountain APIs

**Files:**
- Modify: `src/app.js`
- Modify: `test/route-request-api.test.js`
- Create: `test/destination-search-api.test.js`

**Interfaces:**
- Consumes `searchDestinations({ query }): Promise<Destination[]>`.
- Consumes `saveRouteRequest({ mountainName, description, contact }): Promise<{ id: number }>`.
- Produces `GET /api/destinations/search?q=<keyword>` and the revised `POST /api/route-requests`.

- [ ] **Step 1: Write failing API tests**

Add tests asserting:

```js
const app = createApp({ destinationSearch: async ({ query }) => query === "四姑娘山" ? [{ id: 1, name: query, routes: [], guides: [] }] : [] });
// GET ?q=四姑娘山 -> 200 { results: [{...}] }
// GET without q -> 400 { error: "q is required" }
// repository throw -> 503 { error: "destination search unavailable" }
```

Update the request test to submit `{ mountainName, description, contact }`, assert HTTP 201, and add validation cases for missing/overlong values.

- [ ] **Step 2: Run API tests and verify failure**

Run: `node --test test/destination-search-api.test.js test/route-request-api.test.js`

Expected: FAIL because search is absent and request fields still use only `description`.

- [ ] **Step 3: Implement route validation and dependency injection**

Extend `createApp()` with `destinationSearch`. Normalize strings once, enforce `q <= 100`, `mountainName <= 120`, `description <= 2000`, and `contact <= 255`. Keep public error responses stable and log internal database errors only on the server.

- [ ] **Step 4: Run API tests**

Run: `node --test test/destination-search-api.test.js test/route-request-api.test.js`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/app.js test/destination-search-api.test.js test/route-request-api.test.js
git commit -m "feat: expose destination search and request APIs"
```

### Task 4: Hero Inline Search Results

**Files:**
- Modify: `web/src/main.jsx`
- Modify: `web/src/styles.css`
- Modify: `test/hero-destination.test.js`

**Interfaces:**
- Calls `GET /api/destinations/search?q=${encodeURIComponent(destination)}`.
- Renders the response `results` beneath `.hero-destination__row`.

- [ ] **Step 1: Write a failing source-level UI regression test**

Assert that `main.jsx` contains `/api/destinations/search`, URL encoding, loading text, empty-result guidance linking to `#inspiration`, result rendering for `peak.routes`, and an error message. Remove the old `已记录目的地` assertion.

- [ ] **Step 2: Run the Hero UI test and verify failure**

Run: `node --test test/hero-destination.test.js`

Expected: FAIL because the form only sets local status.

- [ ] **Step 3: Implement the smallest complete search state**

Add `destinationResults`, `destinationStatus`, and `destinationLoading`. Make `submitDestination` async, clear stale results at submission start, call the search API, and render:

```jsx
<div className="hero-destination__results" aria-live="polite">
  {destinationResults.map((peak) => (
    <article key={peak.id}>
      <h3>{peak.name}</h3>
      <p>{peak.region}{peak.elevation ? ` · ${peak.elevation}m` : ""}</p>
      {peak.routes.map((route) => <span key={route.id}>{route.name} · {route.difficulty}</span>)}
    </article>
  ))}
</div>
```

Disable the submit button while loading. On zero results, show `暂未收录这个目的地，可到页面底部告诉我们` with an anchor to `#inspiration`.

- [ ] **Step 4: Add compact, responsive result styling**

Keep the result panel within the Hero center width, cap its height with internal scrolling, maintain readable contrast over the mountain image, and prevent it from blocking the site header. On mobile use the existing Hero form margins and full available width.

- [ ] **Step 5: Run the Hero test and production build**

Run: `node --test test/hero-destination.test.js && npm run build`

Expected: PASS and Vite build completes.

- [ ] **Step 6: Commit**

```bash
git add web/src/main.jsx web/src/styles.css test/hero-destination.test.js
git commit -m "feat: show destination search results in hero"
```

### Task 5: Bottom Missing-Mountain Submission Form

**Files:**
- Modify: `web/src/main.jsx`
- Modify: `web/src/styles.css`
- Modify: `test/route-request-ui.test.js`

**Interfaces:**
- Calls `POST /api/route-requests` with `{ mountainName, description, contact }`.
- Displays returned request `id` and `status` without adding the request to official results.

- [ ] **Step 1: Update the failing UI test**

Assert labels and IDs for `missing-mountain-name`, `missing-mountain-description`, and `missing-mountain-contact`; assert the exact three-field JSON body and loading/success/error copy.

- [ ] **Step 2: Run the UI test and verify failure**

Run: `node --test test/route-request-ui.test.js`

Expected: FAIL because the form currently posts only `description`.

- [ ] **Step 3: Implement the controlled form**

Require mountain name, keep description and contact optional, preserve all values on failure, clear them only on HTTP 201, disable the button while submitting, and retain `aria-live="polite"` feedback.

- [ ] **Step 4: Style added inputs using the existing inspiration form system**

Reuse the textarea typography, border, focus, and spacing rules for text inputs. Do not introduce a new component or dependency.

- [ ] **Step 5: Run the UI test and build**

Run: `node --test test/route-request-ui.test.js && npm run build`

Expected: PASS and Vite build completes.

- [ ] **Step 6: Commit**

```bash
git add web/src/main.jsx web/src/styles.css test/route-request-ui.test.js
git commit -m "feat: submit missing mountains from homepage"
```

### Task 6: Install, DBeaver Apply, And End-To-End Verification

**Files:**
- Modify: `package-lock.json`
- Modify: `PROGRESS.md`
- Modify: `DECISIONS.md`
- Modify: `NEXT_TASKS.md`
- Modify: `MEMORY_INDEX.md`

**Interfaces:**
- Requires the existing `.env` keys `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`.
- Produces a running schema and verified API/database round trip.

- [ ] **Step 1: Install the declared database driver**

Run: `npm install`

Expected: `node_modules/mysql2` exists and `package-lock.json` records `mysql2`.

- [ ] **Step 2: Apply the schema in DBeaver**

Open the existing MySQL connection, select `climbing_website`, execute all of `database/schema.sql`, and refresh Tables. Verify all six tables and their indexes/foreign keys. If no connection or credentials exist, stop and request them instead of creating guessed credentials.

- [ ] **Step 3: Insert one minimal real verification destination in DBeaver**

Use a destination the user confirms as real. Insert one `peaks` row and one associated approved `routes` row. Do not insert fabricated bulk content.

- [ ] **Step 4: Run complete automated verification**

Run: `npm test`

Expected: all tests pass.

Run: `npm run build`

Expected: Vite production build completes without errors.

- [ ] **Step 5: Run API/database smoke tests**

Start the project with `npm run dev`. Search the inserted mountain through the Hero and confirm its route renders. Submit one clearly marked test missing mountain through the bottom form, confirm the returned ID, and verify the matching `route_requests` row in DBeaver. Confirm the submission does not appear in Hero search.

- [ ] **Step 6: Update project memory**

Record the schema/API/UI outcome and verification evidence in `PROGRESS.md`; document the public-write boundary in `DECISIONS.md`; update `MEMORY_INDEX.md` and remove completed database setup items from `NEXT_TASKS.md`.

- [ ] **Step 7: Commit**

```bash
git add package-lock.json MEMORY_INDEX.md PROGRESS.md DECISIONS.md NEXT_TASKS.md
git commit -m "chore: verify destination database workflow"
```
