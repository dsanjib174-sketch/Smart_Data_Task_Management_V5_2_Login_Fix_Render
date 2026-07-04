const express=require('express');
const bcrypt=require('bcryptjs');
const db=require('../utils/db');
const {requireRole}=require('../middleware/auth');
const router=express.Router();
router.use(requireRole('super_admin'));
router.get('/',async(req,res)=>{
 const [clients, users, tasks, invoices]=await Promise.all([
  db.query('SELECT COUNT(*) c FROM companies'), db.query('SELECT COUNT(*) c FROM users'), db.query('SELECT COUNT(*) c FROM tasks'), db.query('SELECT COALESCE(SUM(total_amount),0) total FROM subscription_invoices')]);
 res.render('superadmin/dashboard',{title:'Super Admin Dashboard', stats:{clients:clients.rows[0].c, users:users.rows[0].c, tasks:tasks.rows[0].c, revenue:invoices.rows[0].total}});
});
router.get('/clients',async(req,res)=>{ const r=await db.query('SELECT * FROM companies ORDER BY created_at DESC'); const plans=await db.query('SELECT * FROM subscription_plans WHERE is_active=true ORDER BY price'); res.render('superadmin/clients',{title:'Clients',clients:r.rows,plans:plans.rows}); });
router.post('/clients',async(req,res)=>{
 const {company_name,company_code,contact_name,contact_email,contact_mobile,address,plan_id}=req.body;
 const c=await db.query('INSERT INTO companies(company_name,company_code,contact_name,contact_email,contact_mobile,address) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[company_name,company_code.toUpperCase(),contact_name,contact_email,contact_mobile,address]);
 if(plan_id){ const p=await db.query('SELECT * FROM subscription_plans WHERE id=$1',[plan_id]); if(p.rows[0]) { const end=new Date(); end.setDate(end.getDate()+p.rows[0].duration_days); const s=await db.query('INSERT INTO client_subscriptions(company_id,plan_id,end_date) VALUES($1,$2,$3) RETURNING *',[c.rows[0].id,plan_id,end]); const inv='SDT-'+Date.now(); const amount=Number(p.rows[0].price); const gst=amount*0.18; await db.query('INSERT INTO subscription_invoices(invoice_no,company_id,subscription_id,amount,gst_amount,total_amount) VALUES($1,$2,$3,$4,$5,$6)',[inv,c.rows[0].id,s.rows[0].id,amount,gst,amount+gst]); }}
 req.session.msg='Client created successfully'; res.redirect('/superadmin/clients');
});
router.get('/plans',async(req,res)=>{ const r=await db.query('SELECT * FROM subscription_plans ORDER BY price'); res.render('superadmin/plans',{title:'Subscription Plans',plans:r.rows}); });
router.post('/plans',async(req,res)=>{ const {plan_name,price,duration_days,max_users,features}=req.body; await db.query('INSERT INTO subscription_plans(plan_name,price,duration_days,max_users,features) VALUES($1,$2,$3,$4,$5) ON CONFLICT(plan_name) DO UPDATE SET price=EXCLUDED.price,duration_days=EXCLUDED.duration_days,max_users=EXCLUDED.max_users,features=EXCLUDED.features',[plan_name,price,duration_days,max_users,features]); req.session.msg='Plan saved'; res.redirect('/superadmin/plans'); });
router.get('/users',async(req,res)=>{ const r=await db.query("SELECT * FROM users WHERE role IN ('sd_admin','account','support','developer','sales') ORDER BY created_at DESC"); res.render('superadmin/users',{title:'Smart Data Employees',users:r.rows}); });
router.post('/users',async(req,res)=>{ const {name,email,password,role,department}=req.body; const hash=await bcrypt.hash(password,10); await db.query('INSERT INTO users(name,email,password_hash,role,department,status) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name,password_hash=EXCLUDED.password_hash,role=EXCLUDED.role,department=EXCLUDED.department,status=$6',[name,email.toLowerCase(),hash,role,department,'active']); req.session.msg='Employee user saved'; res.redirect('/superadmin/users'); });
router.get('/invoices',async(req,res)=>{ const r=await db.query('SELECT i.*, c.company_name FROM subscription_invoices i LEFT JOIN companies c ON c.id=i.company_id ORDER BY i.created_at DESC'); res.render('superadmin/invoices',{title:'Subscription Invoices',invoices:r.rows}); });
module.exports=router;
