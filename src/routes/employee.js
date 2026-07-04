const express=require('express'); const db=require('../utils/db'); const {requireRole}=require('../middleware/auth'); const router=express.Router();
router.use(requireRole('sd_admin','account','support','developer','sales'));
router.get('/',async(req,res)=>{ const r=await db.query('SELECT t.*, c.company_name FROM tasks t LEFT JOIN companies c ON c.id=t.company_id ORDER BY t.created_at DESC LIMIT 50'); res.render('employee/dashboard',{title:'Employee Dashboard',tasks:r.rows}); });
module.exports=router;
