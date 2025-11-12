const jwt = require("jsonwebtoken");
const StaffModel = require("../models/staff.model");

const isAuthenticated = async (req, res, next) => {
  let token = req.cookies?.staff_token || req.headers.authorization?.split(" ")[1];

    // console.log(token)

  if (!token) {
    return res
      .status(401)
      .json({ success: false, message: "Unauthorized: No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.loginType !== "Staff") {
      return res.status(401).json({ message: "User are not Staff type." });
    }

    const user = await StaffModel.findById(decoded.id);

    if (!user) {
      return res
        .status(403)
        .json({ success: false, message: "Access denied: User not found" });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};

module.exports = isAuthenticated;
