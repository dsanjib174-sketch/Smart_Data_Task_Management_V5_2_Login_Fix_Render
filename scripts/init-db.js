require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { pool } = require('../src/utils/db');
(async()=>{
  try{
    const sql = fs.readFileSync(path.join(__dirname,'../db/schema.sql'),'utf8');
    await pool.query(sql);
    console.log('Database initialized successfully');
  } catch(e){ console.error('DB init failed:', e.message); process.exit(1); }
  finally{ await pool.end(); }
})();
