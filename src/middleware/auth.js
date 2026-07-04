function requireLogin(req,res,next){ if(!req.session.user) return res.redirect('/login'); next(); }
function requireRole(...roles){ return (req,res,next)=>{ if(!req.session.user) return res.redirect('/login'); if(!roles.includes(req.session.user.role)) return res.status(403).render('404',{title:'Access denied', message:'You do not have permission.'}); next(); }; }
function requireClient(req,res,next){ if(!req.session.user) return res.redirect('/login'); if(!req.session.user.company_id && req.session.user.role !== 'super_admin') return res.status(403).send('Client company missing'); next(); }
module.exports={requireLogin,requireRole,requireClient};
