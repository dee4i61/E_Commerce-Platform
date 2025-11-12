const CuoponModel = require("../models/coupon.model");
const CategoryModel = require("../models/category.model");
const MainProductModel = require("../models/mainProduct.model");
const CompanyProfile = require('../models/companyProfile.model')

exports.addCoupon = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can add." });
    }

    const {
      code,
      discountType,
      discountValue,
      min_Purchase_Amount,
      expiry,
      category = [],
    } = req.body;

    if (!code || !discountValue || !expiry) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingCoupon = await CuoponModel.findOne({ code });
    if (existingCoupon) {
      return res.status(400).json({ message: "Coupon already exists" });
    }

    if (!Array.isArray(category)) {
      return res
        .status(400)
        .json({ message: "Category must be an array of IDs." });
    }

    for (let id of category) {
      const catExists = await CategoryModel.findById(id);
      if (!catExists) {
        return res.status(404).json({ message: `Category not found: ${id}` });
      }
    }

    const newCoupon = new CuoponModel({
      code,
      discountType: discountType || "flat",
      discountValue,
      min_Purchase_Amount: min_Purchase_Amount || 0,
      expiry,
      category,
      isActive: true,
    });
    await newCoupon.save();
    return res.status(200).json({
      message: "Coupon added successfully",
      coupon: newCoupon,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getCoupons = async (req, res) => {
  try {
    const now = new Date();

    await CuoponModel.updateMany(
      { expiry: { $lt: now }, isActive: true },
      { $set: { isActive: false } }
    );

    const coupons = await CuoponModel.find({
      expiry: { $gte: now },
      isActive: true,
    }).populate({
      path: "category",
      select: "title",
    });

    if (coupons.length === 0) {
      return res.status(404).json({ message: "No valid coupons found" });
    }

    return res.status(200).json({ coupons });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getallCoupons = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can get all coupons." });
    }

    const cuopons = await CuoponModel.find();

    if (cuopons.length === 0) {
      return res.status(404).json({ message: "No coupons found" });
    }

    res.status(200).json({
      count: cuopons.length,
      message: "Coupons fetched successfully",
      coupons: cuopons,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getCouponById = async (req, res) => {
  try {
    const { id } = req.params;
    const coupon = await CuoponModel.findById(id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    return res.status(200).json({ coupon });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can update." });
    }

    const { id } = req.params;
    const { code, discountType, discountValue, min_Purchase_Amount, expiry } =
      req.body;
    const coupon = await CuoponModel.findById(id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }
    const updatedCoupon = await CuoponModel.findByIdAndUpdate(
      id,
      {
        code: code || coupon.code,
        discountType: discountType || coupon.discountType,
        discountValue: discountValue || coupon.discountValue,
        min_Purchase_Amount: min_Purchase_Amount || coupon.min_Purchase_Amount,
        expiry: expiry || coupon.expiry,
        isActive: true,
      },
      { new: true }
    );
    return res.status(200).json({
      message: "Coupon updated successfully",
      coupon: updatedCoupon,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.softDeleteCoupon = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can delete." });
    }

    const { id } = req.params;

    const coupon = await CuoponModel.findById(id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found" });
    }

    coupon.isActive = !coupon.isActive;
    await coupon.save();

    return res.status(200).json({
      message: `Coupon is now ${coupon.isActive ? "active" : "inactive"}`,
      coupon,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.applyCoupon = async (req, res) => {
  try {
    const { code, totalAmount, products = [] } = req.body;

    if (!code || !totalAmount) {
      return res.status(400).json({ message: "Code and total amount are required" });
    }

    const coupon = await CuoponModel.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found or inactive" });
    }

    const now = new Date();
    if (coupon.expiry < now) {
      return res.status(400).json({ message: "Coupon has expired" });
    }

    if (coupon.useCount >= 5) {
      coupon.isActive = false;
      await coupon.save();
      return res.status(400).json({ message: "Coupon usage limit (5 times) reached" });
    }

    if (totalAmount < coupon.min_Purchase_Amount) {
      return res.status(400).json({
        message: `Minimum purchase amount is ${coupon.min_Purchase_Amount}`,
      });
    }

    if (coupon.category && coupon.category.length > 0) {
      if (!products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({ message: "Product list required for category-based coupon" });
      }

      const productData = await MainProductModel.find({
        _id: { $in: products },
      }).select("category");

      const productCategories = productData.map((prod) => prod.category.toString());
      const allowedCategories = coupon.category.map((c) => c.toString());

      const isApplicable = productCategories.some((cat) =>
        allowedCategories.includes(cat)
      );
      if (!isApplicable) {
        return res.status(400).json({
          message: "Coupon not applicable to selected product categories",
        });
      }
    }

    let discountAmount = 0;
    if (coupon.discountType === "flat") {
      discountAmount = coupon.discountValue;
    } else if (coupon.discountType === "percentage") {
      discountAmount = (totalAmount * coupon.discountValue) / 100;
    }

    const company = await CompanyProfile.findOne();
    let shippingCost = 0;
    if (company && totalAmount < company.shipping.minAmount) {
      shippingCost = company.shipping.shippingCharge;
    }

    const finalAmount = totalAmount - discountAmount + shippingCost;

    return res.status(200).json({
      message: "Coupon preview successful",
      discountAmount: Math.round(discountAmount),
      finalAmount: Math.round(finalAmount),
      shippingCost,
      couponCode: coupon.code,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

