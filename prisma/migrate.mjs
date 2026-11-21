// Applies prisma/migrations/*/migration.sql to DATABASE_URL, in order, once each.
//
// This is what the container runs at start instead of the Prisma CLI, which
// would add ~260 MB to the image for one command. It needs only `pg`, which
// the server already ships. It keeps the same `_prisma_migrations` table and
// checksums the CLI uses, so `prisma migrate status / dev / deploy` from a
// laptop still agree with what ran here.
//
// New migration: edit prisma/schema.prisma, run `pnpm db:migrate`, commit the
// folder it creates. The next deploy applies it.
import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const dir = join(dirname(fileURLToPath(import.meta.url)), "migrations");
const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[migrate] DATABASE_URL not set: nothing to do");
  process.exit(0);
}

const pending = existsSync(dir)
  ? readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && existsSync(join(dir, e.name, "migration.sql")))
      .map((e) => e.name)
      .sort()
  : [];

const client = new pg.Client({ connectionString: url });
await client.connect();
try {
  // One container at a time; a second one starting alongside waits here and
  // then finds nothing left to apply.
  await client.query("SELECT pg_advisory_lock(72707369)");
  await client.query(`CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id" VARCHAR(36) PRIMARY KEY NOT NULL,
    "checksum" VARCHAR(64) NOT NULL,
    "finished_at" TIMESTAMPTZ,
    "migration_name" VARCHAR(255) NOT NULL,
    "logs" TEXT,
    "rolled_back_at" TIMESTAMPTZ,
    "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "applied_steps_count" INTEGER NOT NULL DEFAULT 0
  )`);
  const { rows } = await client.query(
    `SELECT "migration_name", "finished_at" FROM "_prisma_migrations" WHERE "rolled_back_at" IS NULL`,
  );
  const failed = rows.find((r) => !r.finished_at);
  if (failed) {
    throw new Error(`migration ${failed.migration_name} failed earlier and needs a manual fix`);
  }
  const done = new Set(rows.map((r) => r.migration_name));

  let applied = 0;
  for (const name of pending) {
    if (done.has(name)) continue;
    const sql = readFileSync(join(dir, name, "migration.sql"), "utf8");
    const checksum = createHash("sha256").update(sql).digest("hex");
    console.log(`[migrate] applying ${name}`);
    // The migration and its record commit together, or neither does.
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query(
        `INSERT INTO "_prisma_migrations" ("id", "checksum", "migration_name", "finished_at", "applied_steps_count")
         VALUES ($1, $2, $3, now(), 1)`,
        [randomUUID(), checksum, name],
      );
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw new Error(`migration ${name} failed and was rolled back: ${err.message}`);
    }
    applied++;
  }
  console.log(applied ? `[migrate] applied ${applied} migration(s)` : "[migrate] database is up to date");
} finally {
  await client.end();
}
