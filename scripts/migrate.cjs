const fs = require('node:fs');
const { db } = require('../server/orders.cjs');
async function migrate() {
  const pool = db();
  try { await pool.query(fs.readFileSync(require.resolve('../server/schema.sql'), 'utf8')); }
  finally { await pool.end(); }
}
migrate().catch(() => { console.error('Order database migration failed. Check the database connection and schema privileges.'); process.exitCode = 1; });
