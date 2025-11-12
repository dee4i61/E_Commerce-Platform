const checkPermissions = (requiredPermission) => {
  return (req, res, next) => {
    const user = req.user;

    // Ensure user is authenticated
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: No user found' });
    }

    // Allow access if role is admin or superadmin
    if (user.role === 'admin' || user.role === 'superadmin') {
      return next();
    }

    // Check permission if role is employee
    if (user.role === 'employee') {
      if (user.permission && user.permission.includes(requiredPermission)) {
        return next();
      } else {
        return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
      }
    }

    // If role is unrecognized
    return res.status(403).json({ message: 'Forbidden: Invalid role' });
  };
};

const checkAnyPermission = (requiredPermissions = []) => {
  return (req, res, next) => {
    const user = req.user;

    // User must be authenticated
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized: No user found' });
    }

    // Admin or Superadmin can bypass permission check
    if (user.role === 'admin' || user.role === 'superadmin') {
      return next();
    }

    // Employee must have at least one matching permission
    if (user.role === 'employee') {
      const userPermissions = user.permission || [];

      const hasAnyPermission = requiredPermissions.some((perm) =>
        userPermissions.includes(perm)
      );

      if (hasAnyPermission) {
        return next();
      } else {
        return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
      }
    }

    return res.status(403).json({ message: 'Forbidden: Invalid role' });
  };
};

module.exports = {
  checkPermissions,
  checkAnyPermission
};