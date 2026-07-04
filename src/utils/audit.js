const db = require('./db');
async function log(user, action, details='') {
  try {
    await db.query('INSERT INTO audit_logs(user_id, company_id, action, details) VALUES($1,$2,$3,$4)', [user?.id || null, user?.company_id || null, action, details]);
  } catch(e) { console.error('Audit failed', e.message); }
}
module.exports = { log };
