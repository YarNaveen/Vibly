import fs from "node:fs";
import crypto from "node:crypto";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { DATA_DIR, DB_PATH, STORAGE_DIR } from "./config";

/**
 * Data layer. SQLite (Node built-in driver) keeps local setup dependency-free; the schema
 * mirrors the planned Supabase/PostgreSQL tables so migrating later is a driver swap.
 * Every tenant-owned table carries business_id and every query in the app filters by it.
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner', credits INTEGER NOT NULL DEFAULT 0, plan TEXT NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), name TEXT NOT NULL DEFAULT '',
  industry TEXT NOT NULL DEFAULT 'general', description TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '', phone TEXT NOT NULL DEFAULT '', whatsapp TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '', target_audience TEXT NOT NULL DEFAULT '', language TEXT NOT NULL DEFAULT 'English',
  tone TEXT NOT NULL DEFAULT 'friendly', platforms TEXT NOT NULL DEFAULT '[]', logo_asset_id TEXT,
  colors TEXT NOT NULL DEFAULT '{"primary":"#E11D74","secondary":"#1F1147","accent":"#F5C542"}',
  fonts TEXT NOT NULL DEFAULT '{"heading":"Playfair Display","body":"Inter"}',
  onboarding_complete INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT '',
  price TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '', image_asset_id TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS business_memory (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, kind TEXT NOT NULL, key TEXT NOT NULL, value TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 0, source TEXT NOT NULL DEFAULT 'user', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, channel TEXT NOT NULL DEFAULT 'web', title TEXT NOT NULL DEFAULT 'New conversation',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, conversation_id TEXT NOT NULL, role TEXT NOT NULL, content TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, title TEXT NOT NULL, goal TEXT NOT NULL DEFAULT '',
  occasion TEXT NOT NULL DEFAULT '', brief TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'draft',
  revisions_used INTEGER NOT NULL DEFAULT 0, revisions_allowed INTEGER NOT NULL DEFAULT 2,
  estimated_credits INTEGER NOT NULL DEFAULT 0, conversation_id TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, campaign_id TEXT, kind TEXT NOT NULL, title TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL, mime TEXT NOT NULL, width INTEGER, height INTEGER, duration REAL, meta TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft', is_public INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS generation_jobs (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, user_id TEXT NOT NULL, campaign_id TEXT, type TEXT NOT NULL,
  provider TEXT NOT NULL, model TEXT NOT NULL DEFAULT '', external_id TEXT, status TEXT NOT NULL DEFAULT 'queued',
  input TEXT NOT NULL DEFAULT '{}', output TEXT NOT NULL DEFAULT '{}', error TEXT, credits_charged INTEGER NOT NULL DEFAULT 0,
  cost_usd REAL NOT NULL DEFAULT 0, provider_credits REAL, attempts INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY, campaign_id TEXT NOT NULL, asset_id TEXT, user_id TEXT NOT NULL, decision TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS social_accounts (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, platform TEXT NOT NULL, account_name TEXT NOT NULL DEFAULT '',
  external_id TEXT NOT NULL DEFAULT '', access_token TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'connected',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS scheduled_posts (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, campaign_id TEXT, asset_id TEXT, platform TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '', scheduled_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'draft',
  external_post_id TEXT, error TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, package_id TEXT NOT NULL, amount_inr INTEGER NOT NULL,
  status TEXT NOT NULL, provider TEXT NOT NULL, provider_ref TEXT, period_end TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS credit_transactions (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, amount INTEGER NOT NULL, reason TEXT NOT NULL, ref TEXT,
  balance_after INTEGER NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS analytics_events (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL, type TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY, user_id TEXT, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT, data TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY, created_by TEXT NOT NULL, search TEXT NOT NULL DEFAULT '', place_id TEXT, name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT '', industry TEXT NOT NULL DEFAULT 'general', address TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', website TEXT NOT NULL DEFAULT '', maps_url TEXT NOT NULL DEFAULT '',
  rating REAL, reviews INTEGER, socials TEXT NOT NULL DEFAULT '{}', gaps TEXT NOT NULL DEFAULT '[]', score INTEGER NOT NULL DEFAULT 0,
  pitch TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'new', token TEXT NOT NULL, demo INTEGER NOT NULL DEFAULT 0, business_id TEXT, notes TEXT NOT NULL DEFAULT '',
  last_contact_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS lead_messages (
  id TEXT PRIMARY KEY, lead_id TEXT NOT NULL, direction TEXT NOT NULL, channel TEXT NOT NULL DEFAULT 'email',
  subject TEXT NOT NULL DEFAULT '', body TEXT NOT NULL, status TEXT NOT NULL, intent TEXT, needs_human INTEGER NOT NULL DEFAULT 0,
  author TEXT NOT NULL DEFAULT 'ai', external_id TEXT, error TEXT, created_at TEXT NOT NULL, sent_at TEXT
);
CREATE TABLE IF NOT EXISTS outreach_suppressions (
  email TEXT PRIMARY KEY, reason TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS websites (
  id TEXT PRIMARY KEY, business_id TEXT NOT NULL UNIQUE, slug TEXT NOT NULL UNIQUE, theme TEXT NOT NULL DEFAULT 'classic',
  content TEXT NOT NULL DEFAULT '{}', status TEXT NOT NULL DEFAULT 'draft', published_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_place ON leads(place_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_leads_token ON leads(token);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status, updated_at);
CREATE INDEX IF NOT EXISTS idx_lead_messages ON lead_messages(lead_id, created_at);
CREATE INDEX IF NOT EXISTS idx_business_user ON businesses(user_id);
CREATE INDEX IF NOT EXISTS idx_assets_business ON assets(business_id, created_at);
CREATE INDEX IF NOT EXISTS idx_jobs_business ON generation_jobs(business_id, created_at);
CREATE INDEX IF NOT EXISTS idx_campaigns_business ON campaigns(business_id, created_at);
CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_posts_business ON scheduled_posts(business_id, scheduled_at);
`;

type Row = Record<string, unknown>;

const g = globalThis as unknown as { __db?: DatabaseSync };

export function db(): DatabaseSync {
  if (!g.__db) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
    const d = new DatabaseSync(DB_PATH);
    d.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    d.exec(SCHEMA);
    g.__db = d;
  }
  return g.__db;
}

export function all<T = Row>(sql: string, ...params: SQLInputValue[]): T[] {
  return db().prepare(sql).all(...params) as T[];
}
export function get<T = Row>(sql: string, ...params: SQLInputValue[]): T | undefined {
  return db().prepare(sql).get(...params) as T | undefined;
}
export function run(sql: string, ...params: SQLInputValue[]) {
  return db().prepare(sql).run(...params);
}

export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec("BEGIN");
  try {
    const r = fn();
    d.exec("COMMIT");
    return r;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

export const uid = (prefix = "") => prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
export const now = () => new Date().toISOString();

/** Insert a row from a plain object. Objects/arrays are JSON-encoded, booleans become 0/1. */
export function insert(table: string, data: Record<string, unknown>) {
  const keys = Object.keys(data);
  const vals = keys.map((k) => encode(data[k]));
  run(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`, ...vals);
}

export function update(table: string, id: string, data: Record<string, unknown>, scope?: { column: string; value: string }) {
  const keys = Object.keys(data);
  if (!keys.length) return;
  const vals = keys.map((k) => encode(data[k]));
  let sql = `UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(", ")} WHERE id = ?`;
  vals.push(id);
  if (scope) {
    sql += ` AND ${scope.column} = ?`;
    vals.push(scope.value);
  }
  return run(sql, ...vals);
}

function encode(v: unknown): SQLInputValue {
  if (v === undefined || v === null) return null;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "object") return JSON.stringify(v);
  return v as SQLInputValue;
}

export function parseJson<T>(s: unknown, fallback: T): T {
  if (typeof s !== "string" || !s) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

export function audit(actor: "user" | "agent" | "admin" | "system", action: string, userId: string | null, target?: string, data?: unknown) {
  insert("audit_logs", { id: uid("al_"), user_id: userId, actor, action, target: target ?? null, data: data ?? {}, created_at: now() });
}

export function track(businessId: string, type: string, data: unknown = {}) {
  insert("analytics_events", { id: uid("ev_"), business_id: businessId, type, data, created_at: now() });
}
