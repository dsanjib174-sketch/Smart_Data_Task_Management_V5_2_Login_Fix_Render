require('dotenv').config();
const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const helmet = require('helmet');
const path = require('path');
const { pool } = require('./src/utils/db');

const app = express();
app.set('view engine','ejs');
app.set('views', path.join(__dirname,'views'));
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(express.static(path.join(__dirname,'public')));
app.use(session({
  store: new PgSession({ pool, createTableIfMissing:true }),
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave:false,
  saveUninitialized:false,
  cookie:{ secure:false, maxAge: 1000*60*60*8 }
}));
app.use((req,res,next)=>{ res.locals.appName=process.env.APP_NAME || 'Smart Data Task Management'; res.locals.user=req.session.user; res.locals.msg=req.session.msg; delete req.session.msg; next(); });

app.use('/', require('./src/routes/auth'));
app.use('/superadmin', require('./src/routes/superadmin'));
app.use('/employee', require('./src/routes/employee'));
app.use('/client', require('./src/routes/client'));
app.get('/', (req,res)=> req.session.user ? res.redirect('/dashboard') : res.redirect('/login'));
app.get('/dashboard',(req,res)=>{
 const u=req.session.user; if(!u) return res.redirect('/login');
 if(u.role==='super_admin') return res.redirect('/superadmin');
 if(['sd_admin','account','support','developer','sales'].includes(u.role)) return res.redirect('/employee');
 return res.redirect('/client');
});
app.use((req,res)=>res.status(404).render('404',{title:'Not found',message:'Page not found'}));

const PORT=process.env.PORT || 3000;
app.listen(PORT,()=>console.log(`Smart Data Task Management V6 running on port ${PORT}`));
