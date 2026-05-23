// middleware/auth.js

// Admin check
function isAdmin(req, res, next) {
  if (req.session.user && req.session.user.role === 'admin') return next();
  req.flash('error', 'Admin access only');
  return res.redirect('/login');
}

// Customer check
function isCustomer(req, res, next) {
  if (req.session.user && req.session.user.role === 'customer') return next();
  req.flash('error', 'Please login as customer');
  return res.redirect('/login');
}

// Export both
module.exports = { isAdmin, isCustomer };
