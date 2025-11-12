const express = require("express");
const { signup, verifyPhone, signinRequestOtp, signinVerifyOtp, sendEmailOtp, verifyEmailOtp, sendPhoneOtp, verifyPhoneOtp } = require("../controllers/b2cAuth.controller");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();


// Step 1: Signup with phone number
router.post("/signup", signup);
// Step 2: Verify phone OTP
router.post("/signup/verify-phone", verifyPhone);

// Signin Step 1: Request OTP
router.post("/signin", signinRequestOtp);
// Signin Step 2: Verify OTP
router.post("/signin/verify", signinVerifyOtp);

// Email verification Step 1: Request OTP (user must be logged in & phone verified)
router.post("/verify-email/request-otp", authMiddleware, sendEmailOtp);
// Email verification Step 2: Verify OTP
router.post("/verify-email/confirm-otp", authMiddleware, verifyEmailOtp);

router.post("/verify-phone/request-otp", authMiddleware, sendPhoneOtp);
router.post("/verify-phone/confirm-otp", authMiddleware, verifyPhoneOtp);


module.exports = router;
