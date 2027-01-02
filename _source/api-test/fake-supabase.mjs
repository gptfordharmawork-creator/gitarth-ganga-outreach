// A stand-in for Supabase, for the tests of api/ (run.mjs). It reads supabase/schema.sql and behaves as the real database does where it matters:
// a column the table does not have is refused, so are an empty value where none is allowed, a value outside a CHECK list, a wrong uuid,
// and a client or an account that does not exist. No network, nothing to install:  node _source/api-test/run.mjs
import http from "node:http";
import { readFileSync } from "node:fs";

export function parseSchema(file) {
  const sql = readFileSync(file, "utf8").replace(/--.*$/gm, ""), tables = {};
  for (const m of sql.matchAll(/create table if not exists public\.(\w+)\s*\(([\s\S]*?)\n\);/g)) {
    const cols = {};
    for (const raw of m[2].split(/,\n/)) {
      const line = raw.trim().replace(/\s+/g, " ");
      const c = /^(\w+) (uuid|text|int|boolean|jsonb|timestamptz)\b(.*)$/.exec(line);
      if (!c) continue;
      const rest = c[3], chk = /check \(\s*(?:\w+ is null or )?\(?\s*\w+ in \(([^)]*)\)/.exec(rest);
      cols[c[1]] = { type: c[2], notNull: /not null|primary key/.test(rest), hasDefault: /default /.test(rest),
        oneOf: chk ? chk[1].split(",").map(s => s.trim().replace(/^'|'$/g, "")) : null,
        ref: (/references ([\w.]+)\(/.exec(rest) || [])[1] || null };
    }
    tables[m[1]] = cols;
  }
  return tables;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function startFake(schemaFile) {
  const schema = parseSchema(schemaFile), rows = {}, users = new Map(), log = [];
  for (const t in schema) rows[t] = new Map();
  rows.clients.set("public", { id: "public", name: "Public", slug: "public", status: "active", plan_tier: "free", domains: [], seat_limit: 0, settings: {}, created_at: new Date().toISOString(), updated_at: new Date().toISOString() });

  const bad = (code, message) => ({ status: 400, body: { code, message } });
  function check(table, row, insert) {
    const cols = schema[table];
    for (const k of Object.keys(row)) if (!cols[k]) return bad("PGRST204", `Could not find the '${k}' column of '${table}' in the schema cache`);
    for (const [k, c] of Object.entries(cols)) {
      const given = k in row, v = row[k];
      if (given && v === null && c.notNull) return bad("23502", `null value in column "${k}" of relation "${table}" violates not-null constraint`);
      if (!given && insert && c.notNull && !c.hasDefault) return bad("23502", `null value in column "${k}" of relation "${table}" violates not-null constraint`);
      if (!given || v === null) continue;
      if (c.type === "uuid" && !UUID.test(String(v))) return bad("22P02", `invalid input syntax for type uuid: "${v}"`);
      if (c.type === "int" && !Number.isInteger(v)) return bad("22P02", `invalid input syntax for type integer: "${v}"`);
      if (c.type === "boolean" && typeof v !== "boolean") return bad("22P02", `invalid input syntax for type boolean`);
      if (c.type === "text" && typeof v !== "string") return bad("22P02", `column "${k}" is text, got ${typeof v}`);
      if (c.oneOf && !c.oneOf.includes(v)) return bad("23514", `new row for relation "${table}" violates check constraint on "${k}"`);
      if (c.ref === "public.clients" && !rows.clients.has(v)) return { status: 409, body: { code: "23503", message: `insert or update on table "${table}" violates foreign key constraint (client ${v})` } };
      if (c.ref === "auth.users" && ![...users.values()].some(u => u.id === v)) return { status: 409, body: { code: "23503", message: `insert or update on table "${table}" violates foreign key constraint (user ${v})` } };
    }
    return null;
  }
  function defaults(table, row) {
    const out = {}, now = new Date().toISOString();
    for (const [k, c] of Object.entries(schema[table])) out[k] = k in row ? row[k] : c.type === "jsonb" ? (c.hasDefault ? (/_notes|sources|why|refs|tags|messages|items|domains/.test(k) ? [] : {}) : null) : c.type === "timestamptz" && c.hasDefault ? now : c.type === "int" && c.hasDefault ? 0 : c.type === "boolean" ? (k === "active") : c.oneOf && c.hasDefault ? c.oneOf.includes("new") ? "new" : c.oneOf.includes("active") ? "active" : c.oneOf.includes("member") ? "member" : c.oneOf.includes("student") ? "student" : c.oneOf.includes("free") ? "free" : c.oneOf.includes("user") ? "user" : c.oneOf.includes("mock") ? "mock" : c.oneOf.includes("feedback") ? "feedback" : c.oneOf[0] : c.hasDefault && c.type === "text" ? (k === "client_id" ? "public" : k === "lang" ? "en" : k === "currency" ? "usd" : "") : null;
    return out;
  }
  function filterOf(params, table) {
    const tests = [];
    for (const [k, v] of params) {
      if (["select", "limit", "order", "on_conflict"].includes(k)) continue;
      if (!schema[table][k]) return { error: bad("42703", `column ${table}.${k} does not exist`) };
      const m = /^(eq|neq|lt|lte|gt|gte|is|in)\.(.*)$/s.exec(v); if (!m) return { error: bad("PGRST100", "bad filter") };
      const [, op, val] = m;
      tests.push(r => { const x = r[k]; if (op === "eq") return String(x) === val; if (op === "neq") return String(x) !== val; if (op === "is") return x === null; if (op === "in") return val.slice(1, -1).split(",").includes(String(x)); const a = String(x), b = val; return op === "lt" ? a < b : op === "lte" ? a <= b : op === "gt" ? a > b : a >= b; });
    }
    return { test: r => tests.every(t => t(r)) };
  }

  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url, "http://x"); let body = ""; for await (const c of req) body += c;
    const send = (status, o) => { res.statusCode = status; res.setHeader("Content-Type", "application/json"); res.end(o === undefined ? "" : JSON.stringify(o)); };
    if (u.pathname === "/auth/v1/user") {
      const user = users.get(String(req.headers.authorization || "").replace(/^Bearer /, ""));
      return user ? send(200, { id: user.id, email: user.email, app_metadata: {}, user_metadata: {}, role: "authenticated" }) : send(401, { message: "invalid token" });
    }
    const m = /^\/rest\/v1\/(\w+)$/.exec(u.pathname), table = m && m[1];
    if (!table || !schema[table]) return send(404, { message: "no such table " + table });
    if (!String(req.headers.authorization || "").includes("service-role")) return send(401, { message: "not the service role" });
    const T = rows[table], f = filterOf(u.searchParams, table);
    if (f.error) { log.push([req.method, table, f.error.body.message]); return send(f.error.status, f.error.body); }
    if (req.method === "GET") {
      let list = [...T.values()].filter(f.test);
      const ord = u.searchParams.get("order");
      if (ord) { const [col, dir] = ord.split("."); if (!schema[table][col]) return send(400, { code: "42703", message: `column ${table}.${col} does not exist` }); list.sort((a, b) => String(a[col]).localeCompare(String(b[col])) * (dir === "desc" ? -1 : 1)); }
      return send(200, list.slice(0, +u.searchParams.get("limit") || 1000));
    }
    if (req.method === "POST") {
      const input = JSON.parse(body), list = Array.isArray(input) ? input : [input], upsert = u.searchParams.get("on_conflict") === "id", out = [];
      if (Array.isArray(input) && new Set(list.map(r => Object.keys(r).sort().join())).size > 1) return send(400, { code: "PGRST102", message: "All object keys must match" });
      for (const r of list) {
        const old = T.get(r.id), e = check(table, r, !old);
        if (e) { log.push(["POST", table, e.body.message]); return send(e.status, e.body); }
        if (old && !upsert) return send(409, { code: "23505", message: "duplicate key value violates unique constraint" });
        out.push(old ? { ...old, ...r } : defaults(table, r));
      }
      out.forEach(r => T.set(r.id, r));
      return /return=minimal/.test(req.headers.prefer || "") ? send(201) : send(201, out);
    }
    if (req.method === "PATCH") {
      const patch = JSON.parse(body), e = check(table, patch, false);
      if (e) { log.push(["PATCH", table, e.body.message]); return send(e.status, e.body); }
      const hit = [...T.values()].filter(f.test).map(r => { const n = { ...r, ...patch }; T.set(n.id, n); return n; });
      return send(200, hit);
    }
    if (req.method === "DELETE") {
      for (const r of [...T.values()].filter(f.test)) {
        if (table === "clients" && [...rows.profiles.values()].some(p => p.client_id === r.id)) return send(409, { code: "23503", message: "still referenced" });
        T.delete(r.id);
      }
      return send(204);
    }
    send(405, {});
  });
  return new Promise(ok => server.listen(0, "127.0.0.1", () => ok({
    url: "http://127.0.0.1:" + server.address().port, schema, rows, log,
    /* an account as Supabase Auth would hold it, with the profile its trigger makes */
    addUser(token, id, email, profile = {}) {
      users.set(token, { id, email });
      rows.profiles.set(id, defaults("profiles", { id, email, display_name: email.split("@")[0], ...profile }));
    },
    close: () => new Promise(r => server.close(r))
  })));
}
