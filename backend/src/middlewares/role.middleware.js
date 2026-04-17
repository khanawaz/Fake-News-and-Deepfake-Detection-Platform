const AuthError = require("../errors/AuthError");

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AuthError("Insufficient permissions", 403));
    }

    next();
  };
}

module.exports = { requireRole };
