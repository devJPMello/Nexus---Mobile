/**
 * Aplica backend/schema/init-postgres.sql usando DATABASE_URL do .env (raiz do backend).
 * Uso: node scripts/apply-schema.js
 */
const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

async function main() {
  const root = path.join(__dirname, '..');
  const env = { ...loadEnvFile(path.join(root, '.env')), ...process.env };
  const databaseUrl = env.DATABASE_URL;
  if (!databaseUrl) {
    console.error('DATABASE_URL não encontrada no .env do backend.');
    process.exit(1);
  }
  const sslEnabled = env.DB_SSL !== 'false';
  const sqlPath = path.join(root, 'schema', 'init-postgres.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const statements = sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) =>
      s
        .split(/\r?\n/)
        .filter((line) => {
          const t = line.trim();
          return t.length > 0 && !t.startsWith('--');
        })
        .join('\n')
        .trim(),
    )
    .filter((s) => s.length > 0);

  const client = new Client({
    connectionString: databaseUrl,
    ssl: sslEnabled ? { rejectUnauthorized: false } : false,
  });
  await client.connect();
  try {
    for (const stmt of statements) {
      await client.query(stmt + ';');
    }
  } finally {
    await client.end();
  }
  console.log('Schema aplicado: init-postgres.sql');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
