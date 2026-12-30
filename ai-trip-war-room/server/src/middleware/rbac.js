const ROLE_RANK = {
  viewer: 1,
  planner: 2,
  leader: 3,
  admin: 4,
};

function requireRole(...allowedRoles) {
  const allowed = new Set(allowedRoles.map((r) => r.toLowerCase()));
  return (req, res, next) => {
    const role = (req.user?.role || '').toLowerCase();
    if (!allowed.has(role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role permissions' });
    }
    return next();
  };
}

function hasMinimumRole(userRole, minRole) {
  return (ROLE_RANK[userRole] || 0) >= (ROLE_RANK[minRole] || 0);
}

module.exports = { requireRole, hasMinimumRole };