const express = require("express");
const router = express.Router();
const { sendPhoneOtp, verifyPhoneOtp, sendEmailOtp, verifyEmailOtp, registerB2buser } = require("../controllers/b2bAuth.controller"); 
const upload = require('../middleware/multer')
 

router.post("/send-phone-otp", sendPhoneOtp);
router.post("/verify-phone-otp", verifyPhoneOtp);

router.post("/send-email-otp", sendEmailOtp);
router.post("/verify-email-otp", verifyEmailOtp);

router.post("/register", upload.single('profile'), registerB2buser);

module.exports = router;
