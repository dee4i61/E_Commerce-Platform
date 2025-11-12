const CompanyProfile = require("../models/companyProfile.model");


exports.addCompanyProfile = async (req, res) => {
  try {
    const { role } = req.user;

    if (!["superadmin", "admin"].includes(role)) {
      return res.status(403).json({
        message: "Only superadmin or admin can add company profile.",
      });
    }

    const {
      companyName,
      gstNumber,
      address,
      email,
      phoneNo,
      shipping, 
    } = req.body;

    // console.log("req.body", req.body);

    if (
      !companyName ||
      !gstNumber ||
      !address ||
      !email ||
      !phoneNo ||
      !shipping ||
      shipping.minAmount == null ||
      shipping.shippingCharge == null
    ) {
      return res.status(400).json({
        message: "All required fields including shipping must be filled.",
      });
    }

    const newProfile = new CompanyProfile({
      companyName,
      gstNumber,
      address,
      email,
      phoneNo,
      shipping,
    });

    const savedProfile = await newProfile.save();

    return res.status(201).json({
      message: "Company profile created successfully",
      data: savedProfile,
    });

  } catch (error) {
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        message: `${duplicateField} already exists.`,
      });
    }

    return res.status(500).json({
      message: "Server error while creating company profile.",
    });
  }
};

exports.getCompanyProfile = async (req, res) => {
  try {
    const profiles = await CompanyProfile.find().select("-blueDartToken -blueDartTokenCreatedAt");

    return res.status(200).json({ data: profiles });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while fetching company profiles.",
      error: error.message,
    });
  }
};

exports.updateCompanyProfile = async (req, res) => {
  try {
    const { role } = req.user;

    if (!["superadmin", "admin"].includes(role)) {
      return res.status(403).json({
        message: "Only superadmin or admin can update a company profile.",
      });
    }

    const { id } = req.params;
    const updateData = req.body;

    if (updateData.shipping) {
      const { minAmount, shippingCharge } = updateData.shipping;
      if (minAmount == null || shippingCharge == null) {
        return res.status(400).json({
          message: "Both minAmount and shippingCharge are required inside shipping.",
        });
      }
    }

    const updatedProfile = await CompanyProfile.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedProfile) {
      return res.status(404).json({ message: "Company profile not found." });
    }

    return res.status(200).json({
      message: "Company profile updated successfully",
      data: updatedProfile,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error while updating company profile.",
    });
  }
};