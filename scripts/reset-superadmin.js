require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../src/utils/db');
(async()=>{
 try{
  const email = process.env.SUPERADMIN_EMAIL || 'admin@smartdata.local';
  const pass = process.env.SUPERADMIN_PASSWORD || 'Admin12345';
  const name = process.env.SUPERADMIN_NAME || 'Super Admin';
  const hash = await bcrypt.hash(pass, 10);
  await pool.query(`INSERT INTO users(name,email,password_hash,role,status) VALUES($1,$2,$3,'super_admin','active') ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash, role='super_admin', status='active', name=EXCLUDED.name`, [name,email.toLowerCase(),hash]);
  console.log(`Super Admin reset completed. Login: ${email} / ${pass}`);
 } catch(e){ console.error('Reset failed:', e.message); process.exit(1); }
 finally{ await pool.end(); }
})();
