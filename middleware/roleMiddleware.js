const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied: insufficient permissions",
      });
    }
    next();
  };
};

const requireVerification = (req, res, next) => {
  if (!req.user.isVerified) {
    return res.status(403).json({
      message: "Access denied: Your account is pending verification by the admin.",
    });
  }
  next();
};

module.exports = { authorize, requireVerification };