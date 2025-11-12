const jwt = require("jsonwebtoken");
const B2bUser = require("../models/b2b.model");

const authMiddleware = async (req, res, next) => {
  try {
    const token =
      req.cookies.b2b_token || req.headers.authorization?.split(" ")[1];

    console.log("REQ HEADERS COOKIE:", req.headers.cookie);
    console.log("REQ COOKIES PARSED:", req.cookies);

    if (!token) {
      return res.status(401).json({ message: "Unauthorized. Token missing." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.loginType !== "B2b") {
      return res.status(401).json({ message: "User are not B2B type." });
    }

    const b2buser = await B2bUser.findById(decoded.b2bUserId);

    if (!b2buser) {
      return res
        .status(401)
        .json({ message: "User not found. Please contact Admin." });
    }

    // if (b2buser.currentToken !== token) {
    //   return res
    //     .status(401)
    //     .json({
    //       message: "Session expired. You have logged in on another device.",
    //     });
    // }

    req.user = b2buser;
    next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Invalid token", error: error.message });
  }
};

module.exports = authMiddleware;
