const jwt = require("jsonwebtoken");
const B2bModel = require("../models/b2b.model");
const sendEmail = require("../utils/sendMail");
const { uploadOnCloudinary } = require("../utils/cloudinary");
const fs = require("fs");
const bcrypt = require("bcrypt");
const { sendSMS } = require("../utils/sendSMS");

let otpStore = {};

exports.sendPhoneOtp = async (req, res) => {
  try {
    const { phoneNo } = req.body;
    if (!phoneNo) return res.status(400).json({ message: "Phone number required" });

    const existing = await B2bModel.findOne({ phoneNo });
    if (existing) return res.status(409).json({ message: "Phone number already registered" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[phoneNo] = { otp, expires: Date.now() + 2 * 60 * 1000, verified: false };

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
  } catch (err) {
    res.status(500).json({ message: "Error sending phone OTP", error: err.message });
  }
};

exports.verifyPhoneOtp = async (req, res) => {
  const { phoneNo, otp } = req.body;
  const entry = otpStore[phoneNo];
  if (!entry) return res.status(400).json({ message: "No OTP found for this phone" });

  if (entry.expires < Date.now()) return res.status(400).json({ message: "OTP expired" });

  if (entry.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });

  entry.verified = true;
  res.json({ message: "Phone verified successfully" });
};

exports.sendEmailOtp = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email required" });

    const existing = await B2bModel.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore[email] = { otp, expires: Date.now() + 2 * 60 * 1000, verified: false };

    const subject = "Your OTP Code for Verification";
    const message = `
      <div style="font-family: Arial, sans-serif; padding:20px;">
        <h2 style="color:#333;">Email Verification</h2>
        <p>Dear User,</p>
        <p>Your OTP for email verification is:</p>
        <div style="font-size:22px; font-weight:bold; background:#f3f3f3; padding:10px 20px; border-radius:8px; display:inline-block; margin:15px 0; letter-spacing:2px;">
          ${otp}
        </div>
        <p>This OTP is valid for <b>2 minutes</b>. Do not share it with anyone.</p>
        <p style="color:#555;">Best Regards,<br/>Team Dilbahars</p>
      </div>
    `;

    const sent = await sendEmail(email, subject, message);
    if (!sent) return res.status(500).json({ message: "Failed to send OTP email" });

    res.json({ message: "OTP sent to email" });
  } catch (err) {
    res.status(500).json({ message: "Error sending email OTP", error: err.message });
  }
};

exports.verifyEmailOtp = async (req, res) => {
  const { email, otp } = req.body;
  const entry = otpStore[email];
  if (!entry) return res.status(400).json({ message: "No OTP found for this email" });

  if (entry.expires < Date.now()) return res.status(400).json({ message: "OTP expired" });

  if (entry.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });

  entry.verified = true;
  res.json({ message: "Email verified successfully" });
};

exports.registerB2buser = async (req, res) => {
  try {
    let profileData = {};

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "profile");
      if (uploaded) {
        profileData = {
          url: uploaded.secure_url,
          public_id: uploaded.public_id,
        };
      }
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    } else {
      const first =
        req.body["fullname.firstname"]?.charAt(0).toUpperCase() || "";
      const last =
        req.body["fullname.lastname"]?.charAt(0).toUpperCase() || "";
      profileData = first || last ? { initials: first + last } : {};
    }

    const { phoneNo, email, password } = req.body;

    if (!otpStore[phoneNo] || !otpStore[phoneNo].verified) {
      return res.status(400).json({ message: "Invalid OTP for phone number" });
    }

    if (!otpStore[email] || !otpStore[email].verified) {
      return res.status(400).json({ message: "Invalid OTP for email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newB2buser = new B2bModel({
      fullname: {
        firstname: req.body["fullname.firstname"],
        lastname: req.body["fullname.lastname"],
      },
      profile: profileData,
      email,
      phoneNo,
      password: hashedPassword,
      gstnumber: req.body.gstnumber,
      companyname: req.body.companyname,
    });

    await newB2buser.save();

    delete otpStore[phoneNo];
    delete otpStore[email];

    res.status(200).json({
      message: "B2B user registered successfully",
      b2buser: {
        id: newB2buser._id,
        fullname: newB2buser.fullname,
        email: newB2buser.email,
        phoneNo: newB2buser.phoneNo,
        profile: newB2buser.profile,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};