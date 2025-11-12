const B2cModel = require("../models/b2c.model");
const mongoose = require("mongoose");
const { uploadOnCloudinary } = require("../utils/cloudinary");
const fs = require("fs");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendMail");
const SubProductModel = require("../models/subProduct.model");
const { sendSMS } = require("../utils/sendSMS");

exports.loginB2cUser = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Identifier and password are required" });
    }

    const user = await B2cModel.findOne({
      $or: [{ email: identifier }, { phoneNo: identifier }],
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.isActive) {
      user.isActive = true;
      await user.save();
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

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        email: user.email,
        fullname: user.fullname,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.logoutB2cUser = async (req, res) => {
  try {
    const user = await B2cModel.findById(req.user._id);
    if (!user) return res.status(400).json({ message: "User not found" });

    // await B2cModel.findByIdAndUpdate(req.user._id, { isActive: false });
    console.log("logout token clear");

    res.cookie("b2c_token", "", {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      maxAge: 0,
      sameSite: "none", 
      path: "/", // 👈 Important!
    });

    return res.json({ message: "Logged out successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await B2cModel.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({ success: true, user });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.registerB2c = async (req, res) => {
  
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

    const existingUser = await B2cModel.findOne({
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

    const newUser = new B2cModel({
      fullname: {
        firstname: req.body["fullname.firstname"],
        lastname: req.body["fullname.lastname"],
      },
      // profile: profileData,
      email: req.body.email,
      phoneNo: req.body.phoneNo,
      password: hashedPassword,
    });

    await newUser.save();

    try{
         const res=  await sendSMS(
            `Hello ${newUser.fullname.firstname}, Your registration is successful! Welcome to Dilbahars. Start exploring and enjoy the experience.`,
             newUser.phoneNo,
             '1007261008276958769',
          )

          console.log("sms::",res)
        }catch(smsErr){
          console.error("Faild to send approval sms::",smsErr)
        }

    res.status(200).json({
      message: "B2C user registered successfully",
      B2cuser: {
        id: newUser._id,
        fullname: newUser.fullname,
        email: newUser.email,
        phoneNo: newUser.phoneNo,
        profile: newUser.profile,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
    res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

exports.updateB2cProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // profile pic
    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "profile");
      if (uploaded) {
        user.profile = {
          url: uploaded.secure_url,
          public_id: uploaded.public_id,
        };
      }
      fs.existsSync(req.file.path) && fs.unlinkSync(req.file.path);
    }

    if (req.body["fullname.firstname"]?.trim()) {
      user.fullname.firstname = req.body["fullname.firstname"].trim();
    }
    if (req.body["fullname.lastname"]?.trim()) {
      user.fullname.lastname = req.body["fullname.lastname"].trim();
    }

    // ✅ Email update with uniqueness check
    if (req.body.email?.trim() && req.body.email.trim() !== user.email) {
      // const existingEmailUser = await B2cModel.findOne({
      //   email: req.body.email.trim().toLowerCase(),
      //   _id: { $ne: userId }, // exclude current user
      // });
      // if (existingEmailUser) {
      //   return res.status(400).json({ message: "Email already in use by another user" });
      // }

      user.email = req.body.email.trim().toLowerCase();
      user.emailVerified = false; // reset verification
    }

    // ✅ Phone update with uniqueness check
    if (req.body.phoneNo?.trim() && req.body.phoneNo.trim() !== user.phoneNo) {
      const existingPhoneUser = await B2cModel.findOne({
        phoneNo: req.body.phoneNo.trim(),
        _id: { $ne: userId },
      });
      if (existingPhoneUser) {
        return res.status(400).json({ message: "Phone number already in use by another user" });
      }

      user.phoneNo = req.body.phoneNo.trim();
      user.phoneNoVerified = false; // reset verification
    }

    // ✅ Address update
    if (req.body["address[0].addressinfo.street"]?.trim()) {
      user.address[0].addressinfo.street = req.body["address[0].addressinfo.street"].trim();
      user.address[0].addressinfo.city = req.body["address[0].addressinfo.city"]?.trim();
      user.address[0].addressinfo.state = req.body["address[0].addressinfo.state"]?.trim();
      user.address[0].addressinfo.country = req.body["address[0].addressinfo.country"]?.trim();
      user.address[0].addressinfo.pincode = req.body["address[0].addressinfo.pincode"]?.trim();
      user.address[0].addresstype = req.body["address[0].addresstype"]?.trim();
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully. Please re-verify updated phone/email.",
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        emailVerified: user.emailVerified,
        phoneNo: user.phoneNo,
        phoneNoVerified: user.phoneNoVerified,
        profile: user.profile,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};



exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await B2cModel.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

    user.resetToken = token;
    await user.save();

    const resetLink = `http://localhost:3000/reset-password?token=${token}`;
    const subject = "Reset Your Password";
    const message = `
      <h3>Hello ${user.name || "User"},</h3>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}" target="_blank">Reset Password</a>
      <p><b>Note:</b> This link will expire in 10 minutes or after one use.</p>
    `;

    const sent = await sendEmail(user.email, subject, message);
    if (!sent) {
      return res.status(500).json({ message: "Failed to send reset email" });
    }

    res.status(200).json({
      message: "Password reset link sent to email",
      token: token,
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const usedTokens = {};

exports.changePassword = async (req, res) => {
  try {
    const { token, password, confirmPassword } = req.body;

    if (!token || !password || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" });
    }

    if (usedTokens[token]) {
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

    const user = await B2cModel.findById(decoded.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    await user.save();

    // Mark the token as used

    usedTokens[token] = true;

    return res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    console.log(err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const userId = req.user._id;
    const { oldPassword, newPassword, confirmPassword } = req.body;

    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const user = await B2cModel.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect." });
    }

    if (newPassword !== confirmPassword) {
      return res
        .status(400)
        .json({ message: "New password and confirm password do not match." });
    }

    if (await bcrypt.compare(newPassword, user.password)) {
      return res
        .status(400)
        .json({ message: "New password cannot be the same as old password." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.status(200).json({ message: "Password changed successfully." });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.toggleFavorite = async (req, res) => {
  try {
    const { productId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const subProduct = await SubProductModel.findById(productId);
    if (!subProduct)
      return res.status(404).json({ error: "SubProduct not found" });

    const isFavorite = user.favorites.includes(productId);

    if (isFavorite) {
      user.favorites = user.favorites.filter(
        (id) => id.toString() !== productId
      );
    } else {
      user.favorites.push(productId);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: isFavorite ? "Removed from favorites" : "Added to favorites",
      favoriteCount: user.favorites.length,
      updatedFavorites: user.favorites,
    });
  } catch (error) {
    console.error("Error toggling favorite:", error);
    res.status(500).json({ error: "Server error toggling favorite" });
  }
};

exports.getUserFavorites = async (req, res) => {
  try {
    const user = await B2cModel.findById(req.user._id).populate("favorites");
    if (!user) return res.status(404).json({ error: "User not found" });

    const total = user.favorites.length;

    res.status(200).json({
      success: true,
      total,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error("Error fetching favorites:", error);
    res.status(500).json({ error: "Server error" });
  }
};

exports.addAddressToUser = async (req, res) => {
  try {
    console.log("req.body", req.body);
    const userId = req.user._id;
    const { street, city, state, country, pincode, addresstype, customType } =
      req.body;

    if (!street || !city || !state || !country || !pincode || !addresstype) {
      return res.status(400).json({ error: "All address fields are required" });
    }

    if (addresstype === "other" && !customType) {
      return res.status(400).json({
        error: 'Custom address type is required when type is "other"',
      });
    }

    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const newAddress = {
      addressinfo: { street, city, state, country, pincode },
      addresstype,
    };

    if (addresstype === "other") {
      newAddress.customType = customType;
    }

    user.address.push(newAddress);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Address added successfully",
      addresses: user.address,
    });
  } catch (error) {
    console.error("Add address error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.deleteAddressFromUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const { addressId } = req.params;

    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const initialLength = user.address.length;
    user.address = user.address.filter((a) => a._id.toString() !== addressId);

    if (user.address.length === initialLength)
      return res.status(404).json({ error: "Address not found" });

    await user.save();

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
      addresses: user.address,
    });
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.updateAddressOfUserById = async (req, res) => {
  try {
    const userId = req.user._id;
    const addressId = req.params.id;

    const { street, city, state, country, pincode, addresstype, customType } =
      req.body;

    if (!street || !city || !state || !country || !pincode || !addresstype) {
      return res.status(400).json({ error: "All address fields are required" });
    }

    if (addresstype === "other" && (!customType || customType.trim() === "")) {
      return res.status(400).json({
        error: 'Custom address type is required when type is "other"',
      });
    }

    const user = await B2cModel.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    const addressToUpdate = user.address.id(addressId);
    if (!addressToUpdate) {
      return res.status(404).json({ error: "Address not found" });
    }

    addressToUpdate.addressinfo = { street, city, state, country, pincode };
    addressToUpdate.addresstype = addresstype;

    if (addresstype === "other") {
      addressToUpdate.customType = customType;
    } else {
      addressToUpdate.customType = undefined;
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      addresses: user.address,
    });
  } catch (error) {
    console.error("Update address error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};
