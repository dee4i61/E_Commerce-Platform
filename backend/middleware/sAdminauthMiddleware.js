const jwt = require('jsonwebtoken');
const StaffModel = require('../models/staff.model');

const isSuperAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1] || req.cookies?.staff_token ;

  if (!token) return res.status(401).json({ success: false, message: "Unauthorized" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await StaffModel.findById(decoded.id);

    if (!user || !["superadmin", "admin"].includes(user.role)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};


module.exports = isSuperAdmin;