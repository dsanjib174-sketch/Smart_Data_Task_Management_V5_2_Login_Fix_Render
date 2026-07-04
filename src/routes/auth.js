const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../utils/db');
const router = express.Router();

router.get('/login',(req,res)=>res.render('auth/login',{title:'Login'}));
router.post('/login', async(req,res)=>{
 try{
  const email=(req.body.email||'').trim().toLowerCase();
  const password=req.body.password||'';
  const r=await db.query('SELECT * FROM users WHERE email=$1 LIMIT 1',[email]);
  if(!r.rows.length){ req.session.msg='Invalid email or password'; return res.redirect('/login'); }
  const user=r.rows[0];
  if(user.status !== 'active'){ req.session.msg='User is inactive'; return res.redirect('/login'); }
  const ok=await bcrypt.compare(password, user.password_hash);
  if(!ok){ req.session.msg='Invalid email or password'; return res.redirect('/login'); }
  req.session.user={id:user.id, company_id:user.company_id, name:user.name, email:user.email, role:user.role, department:user.department};
  res.redirect('/dashboard');
 }catch(e){ console.error(e); req.session.msg='Login error: '+e.message; res.redirect('/login'); }
});
router.get('/logout',(req,res)=>req.session.destroy(()=>res.redirect('/login')));
router.get('/setup-admin', async(req,res)=>{
 if((req.query.key||'') !== (process.env.SETUP_KEY || 'SETUP2026')) return res.status(403).send('Invalid setup key');
 try{
  const email=(process.env.SUPERADMIN_EMAIL || 'admin@smartdata.local').toLowerCase();
  const pass=process.env.SUPERADMIN_PASSWORD || 'Admin12345';
  const name=process.env.SUPERADMIN_NAME || 'Super Admin';
  const hash=await bcrypt.hash(pass,10);
  await db.query(`INSERT INTO users(name,email,password_hash,role,status) VALUES($1,$2,$3,'super_admin','active') ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash, role='super_admin', status='active'`,[name,email,hash]);
  res.send(`<h2>Super Admin Ready</h2><p>Email: ${email}</p><p>Password: ${pass}</p><p><a href="/login">Go to Login</a></p>`);
 }catch(e){res.status(500).send(e.message)}
});
router.get('/forgot-password',(req,res)=>res.render('auth/forgot-password',{title:'Reset Password'}));
router.post('/forgot-password', async(req,res)=>{
 if((req.body.reset_code||'') !== (process.env.SETUP_KEY || 'SETUP2026')){ req.session.msg='Invalid reset code'; return res.redirect('/forgot-password'); }
 const email=(req.body.email||'').trim().toLowerCase();
 const pass=req.body.password||'';
 if(pass.length<6){ req.session.msg='Password must be minimum 6 characters'; return res.redirect('/forgot-password'); }
 const hash=await bcrypt.hash(pass,10);
 const r=await db.query('UPDATE users SET password_hash=$1,status=$2 WHERE email=$3 RETURNING email',[hash,'active',email]);
 req.session.msg = r.rows.length ? 'Password reset successfully' : 'Email not found';
 res.redirect('/login');
});
module.exports=router;
