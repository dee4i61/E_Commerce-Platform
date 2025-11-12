const B2bModel = require("../models/b2b.model");
const { uploadOnCloudinary } = require("../utils/cloudinary");
const fs = require("fs");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendMail");

exports.loginB2bUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password)
      return res
        .status(400)
        .json({ message: "Identifier and password are required" });

    const b2buser = await B2bModel.findOne({
      $or: [{ email: identifier }, { phoneNo: identifier }],
    });
    if (!b2buser)
      return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, b2buser.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    if (!b2buser.isActive) b2buser.isActive = true;

    const token = jwt.sign(
      { b2bUserId: b2buser._id, loginType: "B2b" },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );
    b2buser.currentToken = token;
    await b2buser.save();

    res.cookie("b2b_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "none",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/", //  Important!
    });

    res.status(200).json({
      message: "Login successful",
      token,
      b2buser: {
        id: b2buser._id,
        email: b2buser.email,
        fullname: b2buser.fullname,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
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
      const last = req.body["fullname.lastname"]?.charAt(0).toUpperCase() || "";
      if (first || last) {
        profileData = { initials: first + last };
      } else {
        profileData = {};
      }
    }

    // Check for existing email or phone number
    const existingUser = await B2bModel.findOne({
      $or: [{ email: req.body.email }, { phoneNo: req.body.phoneNo }],
    });

    if (existingUser) {
      console.log("Email or Phone number already exists.");

      return res.status(409).json({
        message:
          existingUser.email === req.body.email
            ? "Email is already registered."
            : "Phone number is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const newB2buser = new B2bModel({
      fullname: {
        firstname: req.body["fullname.firstname"],
        lastname: req.body["fullname.lastname"],
      },
      profile: profileData,
      email: req.body.email,
      phoneNo: req.body.phoneNo,
      password: hashedPassword,
      gstnumber: req.body.gstnumber,
      companyname: req.body.companyname,
    });

    await newB2buser.save();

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

exports.logoutB2bUser = async (req, res) => {
  try {
    const user = req.user;
    user.currentToken = null;
    await user.save();

    res.cookie("b2b_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
      sameSite: "none",
      path: "/", // 👈 Important!
    });
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    res.status(500).json({ message: "Logout failed", error: error.message });
  }
};

exports.getB2bProfile = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res
        .status(400)
        .json({ message: "Unauthorized: User info missing in request" });
    }

    const userId = req.user._id;
    const user = await B2bModel.findById(userId).populate("interestProduct");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile fetched successfully",
      user: {
        id: user._id,
        email: user.email,
        fullname: user.fullname,
        phoneNo: user.phoneNo,
        gstnumber: user.gstnumber,
        companyname: user.companyname,
        profile: user.profile,
        address: user.address,
        interestProduct: user.interestProduct,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch profile",
      error: error.message,
    });
  }
};

exports.updateB2bProfile = async (req, res) => {
  try {
    console.log("req.body", req.body);
    const b2buserId = req.user._id;
    const b2buser = await B2bModel.findById(b2buserId);
    if (!b2buser) return res.status(404).json({ message: "User not found" });

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "profile");
      if (uploaded) {
        b2buser.profile = {
          url: uploaded.secure_url,
          public_id: uploaded.public_id,
        };
      }
      fs.existsSync(req.file.path) && fs.unlinkSync(req.file.path);
    }

    const {
      ["fullname.firstname"]: firstname,
      ["fullname.lastname"]: lastname,
      email,
      phoneNo,
      companyname,
      ["address[0].addressinfo.street"]: street,
      ["address[0].addressinfo.city"]: city,
      ["address[0].addressinfo.state"]: state,
      ["address[0].addressinfo.country"]: country,
      ["address[0].addressinfo.pincode"]: pincode,
      ["address[0].addresstype"]: addresstype,
    } = req.body;

    if (firstname?.trim()) b2buser.fullname.firstname = firstname.trim();
    if (lastname?.trim()) b2buser.fullname.lastname = lastname.trim();

    if (email?.trim()) {
      const emailRegex = /\S+@\S+\.\S+/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ message: "Invalid email format" });
      }
      b2buser.email = email.trim();
    }

    if (phoneNo?.trim()) {
      if (!/^\d{10}$/.test(phoneNo.trim())) {
        return res
          .status(400)
          .json({ message: "Phone number must be 10 digits" });
      }
      b2buser.phoneNo = phoneNo.trim();
    }

    if (companyname?.trim()) {
      b2buser.companyname = companyname.trim();
    }

    if (street?.trim()) {
      if (!Array.isArray(b2buser.address) || !b2buser.address[0]) {
        b2buser.address = [
          {
            addressinfo: {
              street: "",
              city: "",
              state: "",
              country: "",
              pincode: "",
            },
            addresstype: "",
          },
        ];
      }

      if (!city || !state || !country || !pincode || !addresstype) {
        return res
          .status(400)
          .json({ message: "Complete address fields are required" });
      }

      if (!/^\d{5,6}$/.test(pincode.trim())) {
        return res.status(400).json({ message: "Invalid pincode format" });
      }

      const validTypes = ["home", "work", "other"];
      if (!validTypes.includes(addresstype.trim())) {
        return res.status(400).json({ message: "Invalid address type" });
      }

      b2buser.address[0].addressinfo.street = street.trim();
      b2buser.address[0].addressinfo.city = city.trim();
      b2buser.address[0].addressinfo.state = state.trim();
      b2buser.address[0].addressinfo.country = country.trim();
      b2buser.address[0].addressinfo.pincode = pincode.trim();
      b2buser.address[0].addresstype = addresstype.trim();
    }

    await b2buser.save();

    res.status(200).json({
      message: "Profile update successfully",
      b2buser: {
        b2buserID: b2buser._id,
        fullname: b2buser.fullname,
        email: b2buser.email,
        phoneNo: b2buser.phoneNo,
        profile: b2buser.profile,
        address: b2buser.address,
        gstnumber: b2buser.gstnumber,
        companyname: b2buser.companyname,
        interestProduct: b2buser.interestProduct,
        isActive: b2buser.isActive,
        createdAt: b2buser.createdAt,
        updatedAt: b2buser.updatedAt,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const b2buser = await B2bModel.findOne({ email });

    if (!b2buser) return res.status(404).json({ message: "User not found" });

    const token = jwt.sign({ b2bUserId: b2buser._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    b2buser.resetToken = token;
    await b2buser.save();

    const resetLink = `/reset-password/${token}`;
    const subject = "Reset your Password";
    const message = `
      <h3>Hello ${b2buser.name || "User"},</h3>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}" target="_blank">Reset Password</a>
      <p><b>Note:</b> This link will expire in 10 minutes or after one use.</p>
    `;

    const sent = await sendEmail(b2buser.email, subject, message);
    if (!sent) {
      return res.status(500).json({ message: "Fail to sent reset email" });
    }

    res.status(200).json({
      message: "Password reset link sent to your email",
      token: token,
    });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const usedToken = {};

exports.changepassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Password do not match" });
    }

    if (usedToken[token]) {
      return res
        .status(401)
        .json({ message: "This token has already been used" });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: "Invalid or expired token" });
    }

    const b2buser = await B2bModel.findById(decoded.b2bUserId);
    if (!b2buser) {
      return res.status(404).json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    b2buser.password = hashedPassword;
    await b2buser.save();

    usedToken[token] = true;

    return res.status(200).json({ message: "Password change Successfully" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const b2buserId = req.user._id;
    const { oldpassword, newpassword, confirmpassword } = req.body;

    if (!oldpassword || !newpassword || !confirmpassword) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const user = await B2bModel.findById(b2buserId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(oldpassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect." });
    }

    if (newpassword !== confirmpassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password do not match." });
    }

    const isSameAsOld = await bcrypt.compare(newpassword, user.password);
    if (isSameAsOld) {
      return res
        .status(400)
        .json({ message: "New password cannot be the same as old password." });
    }

    const hashedPassword = await bcrypt.hash(newpassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: "Password reset successfully." });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
