const mongoose = require("mongoose");
const CategoryModel = require("../models/category.model");
const SubProductModel = require("../models/subProduct.model");
const Coupon = require("../models/coupon.model");
const MainProductModel = require("../models/mainProduct.model");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Regex for uppercase alphanumeric with optional special characters (4–16 chars)
const COUPON_CODE_REGEX = /^[A-Z0-9]{4,16}$/;

exports.addCoupon = async (req, res) => {
  try {
    const {
      code,
      category = [],
      discountType,
      discountValue,
      giftProduct,
      min_Purchase_Amount,
      expiry,
      maxCouponUse,
      isPrivate = false,   
      maxUsePerUser = 1, 
    } = req.body;

    // 🔍 Validate coupon code
    if (!code || typeof code !== "string") {
      return res
        .status(400)
        .json({ error: "Coupon code is required and must be a string." });
    }

    const trimmedCode = code.trim().toUpperCase();
    if (!COUPON_CODE_REGEX.test(trimmedCode)) {
      return res.status(400).json({
        error:
          "Coupon code must be 4-16 characters long, uppercase alphanumeric.",
      });
    }

    // 🔍 Validate discount type
    if (
      !discountType ||
      !["flat", "percentage", "product"].includes(discountType)
    ) {
      return res
        .status(400)
        .json({ error: "Invalid or missing discount type." });
    }

    // 🔍 Validate expiry date
    if (!expiry || isNaN(new Date(expiry))) {
      return res.status(400).json({ error: "Valid expiry date is required." });
    }

    const expiryDate = new Date(expiry);
    if (expiryDate <= new Date()) {
      return res
        .status(400)
        .json({ error: "Expiry date must be in the future." });
    }

    // 🔍 Validate maxCouponUse
    if (maxCouponUse !== undefined && maxCouponUse < 1) {
      return res
        .status(400)
        .json({ error: "maxCouponUse must be at least 1." });
    }

// 🔍 Validate maxUsePerUser
    if (maxUsePerUser !== undefined && maxUsePerUser < 1) {
      return res
        .status(400)
        .json({ error: "maxUsePerUser must be at least 1." });
    }

    // ✅ Validate categories
    if (category.length > 0) {
      for (const catId of category) {
        if (!isValidObjectId(catId)) {
          return res
            .status(400)
            .json({ error: `Invalid category ID: ${catId}` });
        }

        const exists = await CategoryModel.exists({ _id: catId });
        if (!exists) {
          return res
            .status(404)
            .json({ error: `Category not found for ID: ${catId}` });
        }
      }
    }

    // 🎁 Validate discountType-specific fields
    if (discountType === "product") {
      if (!giftProduct || !isValidObjectId(giftProduct)) {
        return res.status(400).json({
          error: "Valid giftProduct is required for 'product' discount type.",
        });
      }

      const productExists = await SubProductModel.exists({
        _id: giftProduct,
        isActive: true,
      });
      if (!productExists) {
        return res.status(404).json({ error: "Gift product not found." });
      }

      if (discountValue !== null && discountValue !== undefined) {
        return res.status(400).json({
          error: "discountValue must be null when discountType is 'product'.",
        });
      }
    } else {
      if (
        discountValue === undefined ||
        discountValue === null ||
        typeof discountValue !== "number"
      ) {
        return res.status(400).json({
          error:
            "discountValue is required and must be a number for flat or percentage types.",
        });
      }

      if (giftProduct) {
        return res.status(400).json({
          error:
            "giftProduct must not be provided unless discountType is 'product'.",
        });
      }
    }

    // 🆔 Ensure unique code
    const existingCoupon = await Coupon.findOne({ code: trimmedCode });
    if (existingCoupon) {
      return res.status(409).json({ error: "Coupon code already exists." });
    }

    // ✅ Create coupon
    const newCoupon = new Coupon({
      code: trimmedCode,
      category,
      discountType,
      discountValue: discountType !== "product" ? discountValue : null,
      giftProduct: discountType === "product" ? giftProduct : null,
      min_Purchase_Amount: min_Purchase_Amount || 0,
      expiry: expiryDate,
      maxCouponUse: maxCouponUse || 1,
      isPrivate,    
      maxUsePerUser,
    });

    await newCoupon.save();

    return res.status(201).json({
      message: "Coupon created successfully.",
      coupon: newCoupon,
    });
  } catch (err) {
    console.error("Error creating coupon:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
};

exports.updateCoupon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: "Invalid coupon ID." });
    }

    const existingCoupon = await Coupon.findById(id);
    if (!existingCoupon) {
      return res.status(404).json({ error: "Coupon not found." });
    }

    const {
      code,
      category = [],
      discountType,
      discountValue,
      giftProduct,
      min_Purchase_Amount,
      expiry,
      maxCouponUse,
      isActive,
      isPrivate,     
      maxUsePerUser, 
    } = req.body;

    // Coupon code
    if (code !== undefined) {
      const trimmedCode = code.trim().toUpperCase();

      if (!COUPON_CODE_REGEX.test(trimmedCode)) {
        return res.status(400).json({
          error:
            "Coupon code must be 4-16 characters long and contain only uppercase letters and numbers (A–Z, 0–9).",
        });
      }

      // Ensure uniqueness (if changed)
      if (trimmedCode !== existingCoupon.code) {
        const duplicate = await Coupon.findOne({ code: trimmedCode });
        if (duplicate) {
          return res.status(409).json({ error: "Coupon code already exists." });
        }

        existingCoupon.code = trimmedCode;
      }
    }

    // Discount Type
    if (
      discountType &&
      !["flat", "percentage", "product"].includes(discountType)
    ) {
      return res.status(400).json({ error: "Invalid discount type." });
    }

    if (discountType) {
      existingCoupon.discountType = discountType;

      if (discountType === "product") {
        if (!giftProduct || !isValidObjectId(giftProduct)) {
          return res.status(400).json({
            error: "Valid giftProduct is required for 'product' discount type.",
          });
        }

        const productExists = await SubProductModel.exists({
          _id: giftProduct,
          isActive: true,
        });
        if (!productExists) {
          return res.status(404).json({ error: "Gift product not found." });
        }

        existingCoupon.giftProduct = giftProduct;
        existingCoupon.discountValue = null;
      } else {
        if (
          discountValue === undefined ||
          discountValue === null ||
          typeof discountValue !== "number"
        ) {
          return res.status(400).json({
            error:
              "discountValue is required and must be a number for flat or percentage type.",
          });
        }

        if (giftProduct) {
          return res.status(400).json({
            error:
              "giftProduct must not be set unless discountType is 'product'.",
          });
        }

        existingCoupon.discountValue = discountValue;
        existingCoupon.giftProduct = null;
      }
    }

    // Expiry
    if (expiry) {
      const expiryDate = new Date(expiry);
      if (isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
        return res
          .status(400)
          .json({ error: "Expiry date must be a valid future date." });
      }
      existingCoupon.expiry = expiryDate;
    }

    // maxCouponUse
    if (maxCouponUse !== undefined) {
      if (typeof maxCouponUse !== "number" || maxCouponUse < 1) {
        return res
          .status(400)
          .json({ error: "maxCouponUse must be a number and at least 1." });
      }
      existingCoupon.maxCouponUse = maxCouponUse;
    }

    // maxUsePerUser
    if (maxUsePerUser !== undefined) {
      if (typeof maxUsePerUser !== "number" || maxUsePerUser < 1) {
        return res
          .status(400)
          .json({ error: "maxUsePerUser must be a number and at least 1." });
      }
      existingCoupon.maxUsePerUser = maxUsePerUser;
    }

    // category
    if (Array.isArray(category)) {
      for (const catId of category) {
        if (!isValidObjectId(catId)) {
          return res
            .status(400)
            .json({ error: `Invalid category ID: ${catId}` });
        }

        const exists = await CategoryModel.exists({ _id: catId });
        if (!exists) {
          return res
            .status(404)
            .json({ error: `Category not found for ID: ${catId}` });
        }
      }
      existingCoupon.category = category;
    }

    // min_Purchase_Amount
    if (min_Purchase_Amount !== undefined) {
      if (typeof min_Purchase_Amount !== "number" || min_Purchase_Amount < 0) {
        return res.status(400).json({
          error: "min_Purchase_Amount must be a non-negative number.",
        });
      }
      existingCoupon.min_Purchase_Amount = min_Purchase_Amount;
    }

    // isActive toggle
    if (isActive !== undefined) {
      existingCoupon.isActive = !!isActive;
    }
     // isPrivate toggle
    if (isPrivate !== undefined) {
      existingCoupon.isPrivate = !!isPrivate;
    }

    // Save updated coupon
    await existingCoupon.save();

    return res.status(200).json({
      message: "Coupon updated successfully.",
      coupon: existingCoupon,
    });
  } catch (err) {
    console.error("Error updating coupon:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
};

exports.getAllCoupons = async (req, res) => {
  try {
    const {
      code,
      category,
      discountType,
      isExpiry,
      startDate,
      endDate,
      page = 1,
      limit = 10,
    } = req.query;

    const query = {};

    // 🔍 Search by code (partial, case-insensitive)
    if (code && typeof code === "string") {
      query.code = { $regex: new RegExp(code.trim(), "i") };
    }

    // 🎯 Filter by category
    if (category && mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    }

    // 🎯 Filter by discountType
    if (
      discountType &&
      ["flat", "percentage", "product"].includes(discountType)
    ) {
      query.discountType = discountType;
    }

    // 🎯 Filter by isExpiry
    if (isExpiry !== undefined) {
      query.isExpiry = isExpiry === "true";
    }

    // 📅 Filter by createdAt date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!isNaN(start)) query.createdAt.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!isNaN(end)) query.createdAt.$lte = end;
      }
    }

    // 📄 Pagination setup
    const pageNumber = Math.max(parseInt(page), 1);
    const limitNumber = Math.max(parseInt(limit), 1);
    const skip = (pageNumber - 1) * limitNumber;

    // 🧾 Query execution
    const [coupons, total] = await Promise.all([
      Coupon.find(query)
        .populate("category")
        .populate("giftProduct")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber),
      Coupon.countDocuments(query),
    ]);

    return res.status(200).json({
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / limitNumber),
      coupons,
    });
  } catch (err) {
    console.error("Error fetching coupons:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.getCouponById = async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid coupon ID." });
    }

    // 🔍 Fetch coupon with populated references
    const coupon = await Coupon.findById(id)
      .populate("category") // populate category name
      .populate("giftProduct"); // populate gift product details

    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found." });
    }

    return res.status(200).json({ coupon });
  } catch (err) {
    console.error("Error fetching coupon by ID:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
};

exports.evaluateCoupons = async (req, res) => {
  try {
    const { items = [] } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "SubProduct items are required." });
    }

    const ids = items.map(i => i.subProductId);
    console.log(ids)
    const subProducts = await SubProductModel.find({
        _id: { $in: ids },
        isActive: true,
    });

    console.log(subProducts)

    const priceMap = {};
    subProducts.forEach((sp) => {
      priceMap[sp._id.toString()] = sp.saleingPrice;
    });

    let subtotal = 0;
    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.subProductId) ||
        typeof item.quantity !== "number" ||
        item.quantity < 1
      ) {
        return res
          .status(400)
          .json({ error: "Invalid subProductId or quantity." });
      }

      const price = priceMap[item.subProductId];
      if (price === undefined) {
        return res.status(404).json({
          error: `SubProduct not found or inactive: ${item.subProductId}`,
        });
      }

      subtotal += price * item.quantity;
    }

    const mainProducts = await MainProductModel.find({
      subproduct: { $in: ids },
    }).select("category subproduct");

    const cartCategories = new Set();
    for (const mp of mainProducts) {
      if (mp.category) {
        cartCategories.add(mp.category.toString());
      }
    }

    const now = new Date();
    const coupons = await Coupon.find({
      isActive: true,
      isExpiry: false,
      isPrivate: false,
      expiry: { $gt: now },
    }).populate("giftProduct", "title sku");

    const userId = req.user?._id;

    const results = [];

    for (const coupon of coupons) {
      if (coupon.useCount >= coupon.maxCouponUse) continue;

      if (userId) {
        const userCount = coupon.userUsage.filter(u => u.userId.equals(userId)).length;
        if (userCount >= coupon.maxUsePerUser) continue;
      }

      const couponCategories = coupon.category.map((c) => c.toString());
      const hasCategoryMatch =
        couponCategories.length === 0 ||
        couponCategories.some((cat) => cartCategories.has(cat));

      if (!hasCategoryMatch) continue;

      const applicable = subtotal >= coupon.min_Purchase_Amount;
      let discountAmount = 0;
      let gift = null;
      let extraNeeded = 0;

      if (applicable) {
        if (coupon.discountType === "flat") {
          discountAmount = coupon.discountValue;
        } else if (coupon.discountType === "percentage") {
          discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
        } else if (coupon.discountType === "product") {
          gift = coupon.giftProduct;
        }
      } else {
        extraNeeded = coupon.min_Purchase_Amount - subtotal;
      }

      const payableAmount = applicable
        ? Math.max(0, subtotal - discountAmount)
        : subtotal;

      results.push({
        coupon,
        isApply: applicable,
        reason: applicable
          ? "Coupon applied successfully."
          : `Add ₹${extraNeeded} more to apply this coupon.`,
        subtotal,
        discountAmount: applicable ? discountAmount : 0,
        giftProduct: applicable ? gift : null,
        extraAmountNeeded: applicable ? 0 : extraNeeded,
        payableAmount,
      });
    }

    return res.status(200).json({
      subtotal,
      coupons: results,
    });
  } catch (err) {
    console.error("Error evaluating coupons:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

exports.previewSingleCoupon = async (req, res) => {
  try {
    const { items = [], couponCode } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "SubProduct items are required." });
    }

    if (!couponCode || typeof couponCode !== "string") {
      return res.status(400).json({ error: "Valid coupon code is required." });
    }

    // ✅ Fetch Coupon
    const now = new Date();
    const coupon = await Coupon.findOne({
      code: couponCode.trim().toUpperCase(),
      isActive: true,
      isExpiry: false,
      expiry: { $gt: now },
    }).populate("giftProduct", "title sku");

    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found or expired." });
    }

    if (coupon.useCount >= coupon.maxCouponUse) {
      return res.status(400).json({ error: "Coupon usage limit reached." });
    }

    const userId = req.user?._id;
    if (userId) {
      const userCount = coupon.userUsage.filter(u => u.userId.equals(userId)).length;
      if (userCount >= coupon.maxUsePerUser) {
        return res.status(400).json({
          isApply: false,
          error: "You have exceeded the usage limit for this coupon.",
          // subtotal,
          // payableAmount: subtotal,
          coupon,
        });
      }
    }

    // ✅ Fetch SubProducts
    const ids = items.map((i) => i.subProductId);
    const subProducts = await SubProductModel.find({
      _id: { $in: ids },
      isActive: true,
    });

    const priceMap = {};
    subProducts.forEach((sp) => {
      priceMap[sp._id.toString()] = sp.saleingPrice;
    });

    // ✅ Calculate subtotal
    let subtotal = 0;
    for (const item of items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.subProductId) ||
        typeof item.quantity !== "number" ||
        item.quantity < 1
      ) {
        return res
          .status(400)
          .json({ error: "Invalid subProductId or quantity." });
      }

      const price = priceMap[item.subProductId];
      if (price === undefined) {
        return res.status(404).json({
          error: `SubProduct not found or inactive: ${item.subProductId}`,
        });
      }

      subtotal += price * item.quantity;
    }

    // ✅ Get categories from MainProduct
    const mainProducts = await MainProductModel.find({
      subproduct: { $in: ids },
    }).select("category subproduct");

    const cartCategories = new Set();
    for (const mp of mainProducts) {
      if (mp.category) {
        cartCategories.add(mp.category.toString());
      }
    }

    // ✅ Category Match Check
    const couponCategories = coupon.category.map((c) => c.toString());
    const hasCategoryMatch =
      couponCategories.length === 0 ||
      couponCategories.some((cat) => cartCategories.has(cat));

    if (!hasCategoryMatch) {
      return res.status(200).json({
        isApply: false,
        reason: "Coupon category does not match any item in the cart.",
        subtotal,
        payableAmount: subtotal,
        coupon,
      });
    }

    // ✅ Minimum purchase amount check
    const applicable = subtotal >= coupon.min_Purchase_Amount;
    let discountAmount = 0;
    let gift = null;
    let extraNeeded = 0;

    if (applicable) {
      if (coupon.discountType === "flat") {
        discountAmount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
      } else if (coupon.discountType === "product") {
        gift = coupon.giftProduct;
      }
    } else {
      extraNeeded = coupon.min_Purchase_Amount - subtotal;
    }

    return res.status(200).json({
      isApply: applicable,
      reason: applicable
        ? "Coupon applied successfully."
        : `Add ₹${extraNeeded} more to apply this coupon.`,
      subtotal,
      discountAmount: applicable ? discountAmount : 0,
      giftProduct: applicable ? gift : null,
      extraAmountNeeded: applicable ? 0 : extraNeeded,
      payableAmount: applicable ? subtotal - discountAmount : subtotal,
      coupon,
    });
  } catch (err) {
    console.error("Error previewing coupon:", err);
    return res.status(500).json({ error: "Internal server error." });
  }
};
