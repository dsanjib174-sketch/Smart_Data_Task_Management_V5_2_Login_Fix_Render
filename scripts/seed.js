require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../src/utils/db');
(async()=>{
 try{
  const plans = [
    ['Trial',0,7,3,'Basic task and complaint demo'],
    ['Basic',999,30,10,'Task management, QR complaints, basic reports'],
    ['Standard',2499,30,50,'Advanced analytics, exports, multi department'],
    ['Enterprise',9999,365,500,'Custom branding, priority support, full modules']
  ];
  for (const p of plans) await pool.query(`INSERT INTO subscription_plans(plan_name,price,duration_days,max_users,features) VALUES($1,$2,$3,$4,$5) ON CONFLICT(plan_name) DO NOTHING`, p);
  const email = process.env.SUPERADMIN_EMAIL || 'admin@smartdata.local';
  const pass = process.env.SUPERADMIN_PASSWORD || 'Admin12345';
  const name = process.env.SUPERADMIN_NAME || 'Super Admin';
  const hash = await bcrypt.hash(pass, 10);
  await pool.query(`INSERT INTO users(name,email,password_hash,role,status) VALUES($1,$2,$3,'super_admin','active') ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash, role='super_admin', status='active'`, [name,email.toLowerCase(),hash]);
  console.log(`Seed completed. Super Admin Login: ${email} / ${pass}`);
 } catch(e){ console.error('Seed failed:', e.message); process.exit(1); }
 finally{ await pool.end(); }
})();
