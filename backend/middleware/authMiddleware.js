const jwt = require("jsonwebtoken");
const B2cUser = require("../models/b2c.model");

const authMiddleware = async (req, res, next) => {
  try {
    const token =
      req.cookies?.b2c_token || req.headers.authorization?.split(" ")[1]; // Get token from cookies or headers
    // console.log("Token: ", token);

    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.loginType !== "B2c") {
      return res.status(401).json({ message: "User are not B2C type." });
    }

    const user = await B2cUser.findOne({ _id: decoded.userId, isActive: true });
    if (!user) {
      return res
        .status(401)
        .json({ message: "User not found or inactive. Please contact Admin." });
    }

    req.user = user; // Attach user data to request
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Invalid token", error: error.message });
  }
};

authMiddleware.optional = authMiddleware;

module.exports = authMiddleware;
