#!/usr/bin/env node
/**
 * Exécute un fichier SQL sur Postgres Supabase (lit .env.local).
 * Usage: node scripts/apply-sql.mjs supabase/migrations/202607070001_quit_counters.sql
 */
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function loadEnvLocal() {
  const path = resolve(root, ".env.local");
  const raw = readFileSync(path, "utf8");
  const env = {};
  for (const line of raw.split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i === -1) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return env;
}

function dbUrl(env) {
  const direct = process.env.DATABASE_URL ?? process.env.SUPABASE_DB_URL ?? env.DATABASE_URL ?? env.SUPABASE_DB_URL;
  if (direct) return direct;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL;
  const password = process.env.SUPABASE_DB_PASSWORD ?? env.SUPABASE_DB_PASSWORD;
  if (!url || !password) {
    throw new Error(
      "DATABASE_URL ou (NEXT_PUBLIC_SUPABASE_URL + SUPABASE_DB_PASSWORD) requis dans .env.local",
    );
  }
  const ref = url.replace(/^https?:\/\//, "").split(".")[0];
  return `postgresql://postgres:${encodeURIComponent(password)}@db.${ref}.supabase.co:5432/postgres`;
}

const sqlFile = process.argv[2];
if (!sqlFile) {
  console.error("Usage: node scripts/apply-sql.mjs <fichier.sql>");
  process.exit(1);
}

const sql = readFileSync(resolve(root, sqlFile), "utf8");
const env = loadEnvLocal();
const client = new pg.Client({ connectionString: dbUrl(env), ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  await client.query(sql);
  console.log(`OK — ${sqlFile}`);
} catch (e) {
  console.error("Erreur:", e.message);
  process.exit(1);
} finally {
  await client.end();
}
