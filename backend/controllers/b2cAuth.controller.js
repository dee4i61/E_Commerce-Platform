const jwt = require("jsonwebtoken");
const B2cModel = require("../models/b2c.model");
const sendEmail = require("../utils/sendMail");
const { sendSMS } = require("../utils/sendSMS");

// Generate OTP + JWT
function generateOtpToken(phone, type = "phone") {
    
   
        otp = Math.floor(100000 + Math.random() * 900000).toString(); // random 6-digit
    const payload = {
        phone,
        otp,
        type,
        exp: Math.floor(Date.now() / 1000) + (5 * 60) // expires in 5 min
    };

    

    const token = jwt.sign(payload, process.env.JWT_SECRET);
    return { otp, token };
}

// STEP 1: Signup with phone
exports.signup = async (req, res) => {
    try {
        const { firstname, lastname, phoneNo } = req.body;

        // check if user already exists
        let user = await B2cModel.findOne({ phoneNo });

        if (user && user.phoneNoVerified) {
            return res.status(400).json({ message: "Phone number already registered" });
        }

        // If exists but not verified, overwrite OTP flow
        if (!user) {
            user = new B2cModel({
                fullname: { firstname, lastname },
                phoneNo,
                phoneNoVerified: false
            });
        } else {
            user.fullname = { firstname, lastname };
        }

        // generate OTP + secure JWT
        const { otp, token } = generateOtpToken(phoneNo);
        user.secureOtp = token;
        await user.save();


        try{
          await sendSMS(
            `Your OTP for login on Dilbahars website is ${otp}. Do not share this with anyone for security reasons`,
             phoneNo,
             '1007400267707813168',
          )
        }catch(smsErr){
          console.error("Faild to send approval sms::",smsErr)
        }

        res.status(201).json({
            message: "OTP sent. Please verify your phone.",
            userId: user._id
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Step 2 – Verify Phone OTP
exports.verifyPhone = async (req, res) => {
    try {
        const { userId, otp } = req.body;

        const user = await B2cModel.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (!user.secureOtp) return res.status(400).json({ message: "No OTP found, please request again" });

        // decode JWT
        let decoded;
        try {
            decoded = jwt.verify(user.secureOtp, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({ message: "Invalid OTP token" });
        }

        // ✅ manual expiry check (optional redundancy)
        if (decoded.exp * 1000 < Date.now()) {
            return res.status(400).json({ message: "OTP has expired. Request a new one." });
        }

        // ✅ validate OTP
        if (decoded.otp !== otp || decoded.type !== "phone") {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // success
        user.phoneNoVerified = true;
        user.secureOtp = undefined; // clear
        await user.save();

        try{
         const res=  await sendSMS(
            `Hello ${user.fullname.firstname}, Your registration is successful! Welcome to Dilbahars. Start exploring and enjoy the experience.`,
             user.phoneNo,
             '1007261008276958769',
          )

          console.log("sms::",res)
        }catch(smsErr){
          console.error("Faild to send approval sms::",smsErr)
        }

        const token = jwt.sign(
            { userId: user._id, loginType: "B2c" },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d",
            }
        );

        res.cookie("b2c_token", token, {
            secure: process.env.NODE_ENV === "production",
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: "none",
            path: "/", // 👈 Important!
        });

        res.json({ message: "Phone verified successfully. Signup complete.", user, token });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

//  STEP 1: Request OTP for Signin
exports.signinRequestOtp = async (req, res) => {
    try {
        const { phoneNo } = req.body;

        const user = await B2cModel.findOne({ phoneNo });
        if (!user) return res.status(404).json({ message: "User not found" });

        if (!user.phoneNoVerified) {
            return res.status(400).json({ message: "Phone number is not verified" });
        }

        // generate OTP
        const { otp, token } = generateOtpToken(phoneNo, "phone");
        user.secureOtp = token;
        await user.save();

       try{
          await sendSMS(
            `Your OTP for login on Dilbahars website is ${otp}. Do not share this with anyone for security reasons`,
             phoneNo,
             '1007400267707813168',
          )
        }catch(smsErr){
          console.error("Faild to send approval sms::",smsErr)
        }

        res.json({ message: "OTP sent successfully", phoneNo });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

/**
 * STEP 2: Verify OTP & Signin
 */
exports.signinVerifyOtp = async (req, res) => {
    try {
        const { phoneNo, otp } = req.body;

        const user = await B2cModel.findOne({ phoneNo });
        if (!user) return res.status(404).json({ message: "User not found" });

        if (!user.secureOtp) {
            return res.status(400).json({ message: "No OTP found, please request again" });
        }

        let decoded;
        try {
            // ignore exp because we use otpExp manually
            decoded = jwt.verify(user.secureOtp, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({ message: "Invalid OTP token" });
        }

        // ✅ check expiry
        if (decoded.exp * 1000 < Date.now()) {
            return res.status(400).json({ message: "OTP expired, please request again" });
        }

        // ✅ check OTP & type
        if (decoded.otp !== otp || decoded.type !== "phone") {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // ✅ success → clear OTP
        user.secureOtp = undefined;
        await user.save();

        const token = jwt.sign(
            { userId: user._id, loginType: "B2c" },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d",
            }
        );

        res.cookie("b2c_token", token, {
            secure: process.env.NODE_ENV === "production",
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: "none",
            path: "/", // 👈 Important!
        });


        res.json({
            message: "Signin successful",
            token,
            user
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};


// ✅ Step 1: Send OTP to email
exports.sendEmailOtp = async (req, res) => {
    try {
        const { email } = req.body;
        const userId = req.user._id;

        // find logged-in user
        const user = await B2cModel.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        // check phone is verified
        if (!user.phoneNoVerified) {
            return res.status(400).json({ message: "Phone number must be verified first" });
        }

        const existEmail = await B2cModel.findOne({
            email: email,
            _id: { $ne: userId }   // exclude this id
        });
        if(existEmail) {
            return res.status(400).json({ message: "Email is already in use" });
        }

        // generate OTP
        const { otp, token } = generateOtpToken(email, "email");

        // store OTP + expiry in user (instead of sending plain OTP)
        user.email = email;
        user.secureOtp = token;
        await user.save();

        // TODO: send OTP via email service
        await sendEmail(email, "Email Verification OTP", `Your OTP is ${otp}`);
        console.log(`OTP sent to ${email}: ${otp}`);

        res.json({ message: "OTP sent to email" });
    } catch (error) {
        console.log("Error sending email OTP:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// ✅ Step 2: Verify OTP
exports.verifyEmailOtp = async (req, res) => {
    try {
        const { otp } = req.body;
        const userId = req.user._id;

        // find logged-in user
        const user = await B2cModel.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (!user.secureOtp || !user.email) {
            return res.status(400).json({ message: "No OTP and email found, please request again" });
        }

        let decoded;
        try {
            // ignore exp because we use otpExp manually
            decoded = jwt.verify(user.secureOtp, process.env.JWT_SECRET);
        } catch (err) {
            return res.status(400).json({ message: "Invalid OTP token" });
        }

        // ✅ check expiry
        if (decoded.exp * 1000 < Date.now()) {
            return res.status(400).json({ message: "OTP expired, please request again" });
        }

        // ✅ check OTP & type
        if (decoded.otp !== otp || decoded.type !== "email") {
            return res.status(400).json({ message: "Invalid OTP" });
        }

        // ✅ success → clear OTP
        user.emailVerified = true;
        user.secureOtp = undefined;
        await user.save();

        res.json({ message: "Email verified successfully" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Step 1: Send OTP to new phone number
exports.sendPhoneOtp = async (req, res) => {
  try {
    const { phoneNo } = req.body;
    const userId = req.user._id;

    if (!phoneNo) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    // check if already taken
    const existPhone = await B2cModel.findOne({
      phoneNo,
      _id: { $ne: userId }, // exclude current user
    });
    if (existPhone) {
      return res.status(400).json({ message: "Phone number already in use" });
    }

    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // update phone & reset verification
    user.phoneNo = phoneNo;
    user.phoneNoVerified = false;

    // generate OTP
    const { otp, token } = generateOtpToken(phoneNo);
    user.secureOtp = token;
    await user.save();

    try{
          await sendSMS(
            `Your OTP for login on Dilbahars website is ${otp}. Do not share this with anyone for security reasons`,
             phoneNo,
             '1007400267707813168',
          )
        }catch(smsErr){
          console.error("Faild to send approval sms::",smsErr)
        }

    res.json({ message: "OTP sent to phone" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Step 2: Verify OTP
exports.verifyPhoneOtp = async (req, res) => {
  try {
    const { otp } = req.body;
    const userId = req.user._id;

    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!user.secureOtp || !user.phoneNo) {
      return res.status(400).json({ message: "No OTP and phone found, please request again" });
    }

    let decoded;
    try {
      decoded = jwt.verify(user.secureOtp, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(400).json({ message: "Invalid OTP token" });
    }

    if (decoded.exp * 1000 < Date.now()) {
      return res.status(400).json({ message: "OTP expired, please request again" });
    }

    if (decoded.otp !== otp || decoded.type !== "phone") {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    // ✅ success
    user.phoneNoVerified = true;
    user.secureOtp = undefined;
    await user.save();

    res.json({ message: "Phone verified successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
