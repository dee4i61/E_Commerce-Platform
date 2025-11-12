const fs = require("fs");
const bcrypt = require("bcrypt");
const B2cModel = require("../models/b2c.model");
const B2bModel = require("../models/b2b.model");
const OrderModel = require("../models/order.model");
const QueryModel = require("../models/query.model");
const RFQModel = require("../models/rfq.model");
const StaffModel = require("../models/staff.model");
const { uploadOnCloudinary } = require("../utils/cloudinary");
const jwt = require("jsonwebtoken");
const sendEmail = require("../utils/sendMail");

exports.registerSuperadmin = async (req, res) => {
  try {
    const { name, email, phone, password, address, role } = req.body;

    if (!name || !email || !phone || !password || !address || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!["admin", "superadmin"].includes(role)) {
      return res.status(400).json({ message: "Only admin or superadmin role allowed" });
    }

    const emailExists = await StaffModel.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const phoneExists = await StaffModel.findOne({ phone });
    if (phoneExists) {
      return res.status(400).json({ message: "Phone number already exists" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Profile image is required" });
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "profile");
    let profileData = {
      url: uploaded.secure_url,
      public_id: uploaded.public_id,
    };

    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStaff = await StaffModel.create({
      name,
      email,
      phone,
      address,
      password: hashedPassword,
      profile: profileData,
      role,
    });

    res.status(201).json({
      message: `${role} registered successfully`,
      staff: {
        id: newStaff._id,
        name: newStaff.name,
        email: newStaff.email,
        phone: newStaff.phone,
        role: newStaff.role,
      },
    });
  } catch (error) {
    console.error("Error in superadmin/admin registration:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

exports.registerEmployee = async (req, res) => {
  try {
    const { name, email, phone, address, role, permission } = req.body;

    if (!name || !email || !phone || !address || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (role !== "employee") {
      return res.status(400).json({ message: "Only employee registration is allowed" });
    }

    const creatorRole = req.user?.role;
    if (!["admin", "superadmin"].includes(creatorRole)) {
      return res.status(403).json({ message: "Only admin or superadmin can register an employee" });
    }

    const existingEmail = await StaffModel.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const existingPhone = await StaffModel.findOne({ phone });
    if (existingPhone) {
      return res.status(400).json({ message: "Phone already registered" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Profile image is required" });
    }

    const uploaded = await uploadOnCloudinary(req.file.path, "profile");
    const profileData = {
      url: uploaded.secure_url,
      public_id: uploaded.public_id,
    };

    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    const hashedPassword = await bcrypt.hash(phone, 10); 

    let finalPermissions = permission;
    if (permission && !Array.isArray(permission)) {
      finalPermissions = [permission];
    }

    const newUser = new StaffModel({
      name,
      email,
      phone,
      password: hashedPassword,
      address,
      role,
      profile: profileData,
      permission: finalPermissions,
    });

    await newUser.save();

    res.status(201).json({
      message: `Employee ${email} registered successfully.`,
    });

  } catch (error) {
    console.error("Register error:", error.message || error);
    res.status(500).json({ message: error.message || "Server error" });
  }
};

exports.loginStaff = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await StaffModel.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: "Account not verified by superadmin" });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
        permissions: user.permission,
        loginType: "Staff",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.cookie("staff_token", token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "none",
      secure: true,
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permission,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// exports.getPendingUsers = async (req, res) => {
//   try {
//     const pendingUsers = await StaffModel.find({
//       isVerified: false,
//       role: { $in: ["admin", "employee"] },
//     }).select("name email phone role isactive createdAt");

//     res.status(200).json({
//       success: true,
//       total: pendingUsers.length,
//       pendingUsers,
//     });
//   } catch (error) {
//     console.error("Error fetching pending users:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//     });
//   }
// };


// exports.verifyOrRejectUser = async (req, res) => {
//   try {
//     const { userId, action, permission } = req.body;

//     const user = await StaffModel.findById(userId);
//     if (!user) {
//       return res.status(404).json({ success: false, message: "User not found" });
//     }

//     if (user.role === "superadmin") {
//       return res.status(403).json({ success: false, message: "Cannot update superadmin" });
//     }

//     if (action === "verify") {
//       user.isVerified = true;
//       user.isactive = true;

//       if (user.role === "employee") {
//         if (!permission || !Array.isArray(permission) || permission.length === 0) {
//           return res.status(400).json({
//             success: false,
//             message: "Permission is required for verified employees",
//           });
//         }
//         user.permission = permission;
//       }

//       await user.save();
//       return res.json({ success: true, message: "User verified successfully" });
//     }

//     if (action === "cancel") {
//       user.isactive = false;
//       await user.save();
//       return res.json({ success: true, message: "User cancelled" });
//     }

//     res.status(400).json({ success: false, message: "Invalid action" });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//       error: error.message,
//     });
//   }
// };



// exports.assignPermission = async (req, res) => {
//   try {
//     const { userId, permissions } = req.body;

//     if (!userId || !permissions || !Array.isArray(permissions)) {
//       return res.status(400).json({
//         success: false,
//         message: "userId and permissions (array) are required",
//       });
//     }

//     const user = await StaffModel.findById(userId);
//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     if (user.role !== "employee") {
//       return res.status(400).json({
//         success: false,
//         message: "Only employees can be assigned permissions",
//       });
//     }

//     user.permission = permissions;
//     await user.save();

//     res.status(200).json({
//       success: true,
//       message: "Permissions assigned to employee successfully",
//       user,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Server error",
//       error: error.message,
//     });
//   }
// };


exports.logoutstaff = async (req, res) => {
  try {
    const token = req.cookies.staff_token;

    if (!token) {
      return res.status(401).json({ success: false, message: "Not logged in" });
    }

    res.cookie("staff_token", "", {
      httpOnly: true,
      expires: new Date(0), 
      sameSite: "none",
      secure: true,
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login.",
      });
    }

    const user = await StaffModel.findById(userId).select("-password -__v");
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

exports.updateStaffByadmin = async (req, res) => {
  try {
    const { id } = req.params;
    const userRole = req.user.role;

    if (!["admin", "superadmin"].includes(userRole)) {
      return res.status(403).json({ success: false, message: "Access denied" });
    }

    const {
      name,
      email,
      phone,
      address,
      role,
      permission,
      isVerified,
      isactive
    } = req.body;

    console.log("Request Body:", req.body); 

    const existingEmail = await StaffModel.findOne({ email, _id: { $ne: id } });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered by another user" });
    }

    const existingPhone = await StaffModel.findOne({ phone, _id: { $ne: id } });
    if (existingPhone) {
      return res.status(400).json({ message: "Phone already registered by another user" });
    }

    const updateData = {
      name,
      email,
      phone,
      address,
      role,
      permission: Array.isArray(permission) ? permission : [permission],
      isVerified,
      isactive
    };

    // console.log(updateData); 

    if (role === "employee" && permission) {
      updateData.permission = Array.isArray(permission)
        ? permission
        : [permission];
    }

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "profile");
      updateData.profile = {
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
      };
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    const updatedUser = await StaffModel.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
      select: "-password -__v",
    });

    res.status(200).json({
      success: true,
      message: "Staff profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateMyProfileByEmployee = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const { name, address, email, phone } = req.body;

    const updateData = {};

    if (userRole === "employee") {
      if (email || phone) {
        return res.status(403).json({
          success: false,
          message: "Employees are only allowed to update name, address, and profile picture.",
        });
      }
      if (name) updateData.name = name;
      if (address) updateData.address = address;
    }

    if (["admin", "superadmin"].includes(userRole)) {
      if (name) updateData.name = name;
      if (address) updateData.address = address;
      if (email) updateData.email = email;
      if (phone) updateData.phone = phone;
    }

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "profile");
      updateData.profile = {
        url: uploaded.secure_url,
        public_id: uploaded.public_id,
      };
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    const updatedUser = await StaffModel.findByIdAndUpdate(userId, updateData, {
      new: true,
      runValidators: true,
      select: "-password -__v",
    });

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser,
    });

  } catch (error) {
    console.error("Profile update error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getAllStaff = async (req, res) => {
  try {
    const staffList = await StaffModel.find({
      role: { $in: ["admin", "employee"] },
    }).select("-password -__v");

    res.status(200).json({ success: true, staff: staffList });
  } catch (error) {
    console.error("Get all staff error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// exports.updateStaffBySuperadmin = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const updateFields = req.body;

//     const requester = req.user;
//     if (!["admin", "superadmin"].includes(requester.role)) {
//       return res.status(403).json({
//         message: "Access denied. Only admin or superadmin can update staff.",
//       });
//     }

//     const staff = await StaffModel.findById(id);
//     if (!staff) {
//       return res.status(404).json({ message: "Staff not found" });
//     }

//     if (updateFields.role === "superadmin" && requester.role !== "superadmin") {
//       return res.status(403).json({ message: "Only superadmin can assign superadmin role" });
//     }

//     Object.assign(staff, updateFields);
//     await staff.save();

//     res.status(200).json({
//       message: "Staff profile updated successfully",
//       staff,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };

exports.forgotStaffPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const staff = await StaffModel.findOne({ email });
    if (!staff) {
      return res.status(404).json({ message: "Staff not found" });
    }

    const token = jwt.sign({ userId: staff._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

    staff.resetToken = token;
    await staff.save();

    const resetLink = `${process.env.ADMIN_URL}/reset-password?token=${token}`; // Frontend route
    const subject = "Reset Your Password - Staff";
    const message = `
      <h3>Hello ${staff.name || "Staff"},</h3>
      <p>Click the link below to reset your password:</p>
      <a href="${resetLink}" target="_blank">Reset Password</a>
      <p><b>Note:</b> This link will expire in 10 minutes or after one use.</p>
    `;

    const sent = await sendEmail(staff.email, subject, message);
    if (!sent) {
      return res.status(500).json({ message: "Failed to send reset email" });
    }

    res.status(200).json({
      message: "Password reset link sent to email",
      token: token,
    });
  } catch (error) {
    console.error("Staff Forgot Password Error:", error);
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

    const user = await StaffModel.findById(decoded.userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;
    await user.save();

    // Mark the token as used
    usedTokens[token] = true;

    return res.status(200).json({ message: "Password changed successfully" });
  } catch (err) {
    console.error("Change Password Error:", err);
    return res
      .status(500)
      .json({ message: "Server error", error: err.message });
  }
};

exports.getAllUsersWithDetails = async (req, res) => {
  try {
    const b2cUsers = await B2cModel.find({});
    const b2bUsers = await B2bModel.find({});

    const b2cWithDetails = await Promise.all(
      b2cUsers.map(async (user) => {
        const orders = await OrderModel.find({ customer_id: user._id });
        const queries = await QueryModel.find({
          customer_id: user._id,
          customer_type: "b2c",
        });

        return {
          customer_type: "b2c",
          user,
          orders,
          queries,
        };
      })
    );

    const b2bWithDetails = await Promise.all(
      b2bUsers.map(async (user) => {
        const queries = await QueryModel.find({
          customer_id: user._id,
          customer_type: "b2b",
        });
        const rfqs = await RFQModel.find({ customer_id: user._id }).populate(
          "product.id"
        );
        return {
          customer_type: "b2b",
          user,
          queries,
          rfqs,
        };
      })
    );

    return res.status(200).json({
      message: "B2C and B2B users fetched successfully with related data",
      b2cUsers: b2cWithDetails,
      b2bUsers: b2bWithDetails,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const staffId = req.user._id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword ) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const user = await StaffModel.findById(staffId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect." });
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
