function ensureAuthenticated(req, res, next) {
  if (req.session.user) {
    return next();
  }
  return res.redirect('/login');
}

function ensureRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.redirect('/login');
    }
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).render('layouts/message', {
        title: 'Unauthorized',
        message: 'You do not have permission to access this page.',
        type: 'danger',
        user: req.session.user
      });
    }
    return next();
  };
}

module.exports = { ensureAuthenticated, ensureRole };
