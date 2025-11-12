const OrderModel = require("../models/order.model");
const SubProduct = require("../models/subProduct.model");
const CuoponModel = require("../models/coupon.model");
const MainProductModel = require("../models/mainProduct.model");
const mongoose = require("mongoose");
const razorpay = require("razorpay");
const CompanyProfile = require("../models/companyProfile.model");

const razorpayInstance = new razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET,
});

exports.addOrder = async (req, res) => {
  try {
    const {
      product = [],
      cupon = {},
      address,
      billingAddress,
      payment_id,
    } = req.body;

    console.log(req.body);

    const customer_id = req.user._id;
    const orderupdatedby = req.user._id;

    if (!orderupdatedby)
      return res.status(401).json({ message: "Unauthorized" });
    if (!product.length)
      return res.status(400).json({ message: +"product array is required" });
    if (!address)
      return res.status(400).json({ message: "address is required" });
    if (!billingAddress)
      return res.status(400).json({ message: "billingAddress is required" });
    return res.status(400).json({ message: "billingAddress is required" });

    const ids = product.map((p) => p.product_id);
    const subProducts = await SubProduct.find({
      _id: { $in: ids },
      isActive: true,
    }).lean();

    if (subProducts.length !== product.length)
      return res
        .status(400)
        .json({ message: "Some products not found or inactive" });

    const priceMap = {};
    subProducts.forEach((sp) => {
      priceMap[sp._id.toString()] = sp.saleingPrice;
    });

    const rebuiltProduct = product.map((item) => {
      const quantity = item.quantity || 1;
      const salePrice = priceMap[item.product_id];
      return {
        product_id: item.product_id,
        quantity,
        productTotalAm: salePrice * quantity,
      };
    });

    const totalPrice = rebuiltProduct.reduce(
      (sum, p) => sum + p.productTotalAm,
      0
    );
    const shippingCost = totalPrice >= 999 ? 0 : 50;

    let couponAmount = 0;
    let appliedCoupon = null;

    if (cupon?.code) {
      const coupon = await CuoponModel.findOne({
        code: cupon.code.trim().toUpperCase(),
        isActive: true,
      });

      if (!coupon) {
        return res.status(404).json({ message: "Invalid or inactive coupon" });
      }

      const now = new Date();
      if (coupon.expiry < now) {
        return res.status(400).json({ message: "Coupon has expired" });
      }

      if (coupon.useCount >= 5) {
        coupon.isActive = false;
        await coupon.save();
        return res.status(400).json({ message: "Coupon usage limit reached" });
      }

      if (totalPrice < coupon.min_Purchase_Amount) {
        return res.status(400).json({
          message: `Minimum purchase amount is ${coupon.min_Purchase_Amount}`,
        });
      }

      if (coupon.category && coupon.category.length > 0) {
        const mainProductIds = await MainProductModel.find({
          subproduct: { $in: ids },
        })
          .select("_id category")
          .lean();

        const usedCategoryIds = mainProductIds.map((mp) =>
          mp.category.toString()
        );
        const allowedCategoryIds = coupon.category.map((c) => c.toString());

        const isValid = usedCategoryIds.some((cat) =>
          allowedCategoryIds.includes(cat)
        );
        if (!isValid) {
          return res.status(400).json({
            message: "Coupon is not valid for selected product categories",
          });
        }
      }

      if (coupon.discountType === "flat") {
        couponAmount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        couponAmount = (totalPrice * coupon.discountValue) / 100;
      }

      coupon.useCount += 1;
      if (coupon.useCount >= 5) coupon.isActive = false;
      await coupon.save();

      appliedCoupon = {
        code: coupon.code,
        amount: Math.round(couponAmount),
      };
    }

    const paybleAm = totalPrice - couponAmount + shippingCost;

    const order = await OrderModel.create({
      customer_id,
      product: rebuiltProduct,
      totalPrice,
      cupon: appliedCoupon,
      shippingCost,
      paybleAm,
      address,
      billingAddress,
      payment_id: payment_id || null,
      statusHistory: [
        {
          status: "Pending",
          updatedBy: orderupdatedby,
        },
      ],
      cancelledByCustomer: false,
      cancelledAt: null,
    });

    res.status(201).json({ message: "Order placed successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createRazorpayOrder = async (req, res) => {
  try {
    console.log("req.body", req.body);
    const { amount, product, cupon } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }
    if (!product || !Array.isArray(product) || product.length === 0) {
      return res.status(400).json({ message: "Product array is required" });
    }

    // Fetch product prices from the database
    const ids = product.map((p) => p.product_id);
    const subProducts = await SubProduct.find({
      _id: { $in: ids },
      isActive: true,
    }).lean();

    if (subProducts.length !== product.length) {
      return res
        .status(400)
        .json({ message: "Some products not found or inactive" });
    }

    // Calculate server-side total
    const priceMap = {};
    subProducts.forEach((sp) => {
      priceMap[sp._id.toString()] = sp.saleingPrice;
    });

    const rebuiltProduct = product.map((item) => {
      const quantity = item.quantity || 1;
      const salePrice = priceMap[item.product_id];
      return {
        product_id: item.product_id,
        quantity,
        productTotalAm: salePrice * quantity,
      };
    });

    const totalPrice = rebuiltProduct.reduce(
      (sum, p) => sum + p.productTotalAm,
      0
    );

    let shippingCost = 0;
    const company = await CompanyProfile.findOne();
    if (company && totalPrice < company.shipping.minAmount) {
      shippingCost = company.shipping.shippingCharge;
    }

    // const shippingCost = totalPrice >= CompanyProfile.shipping.minAmount ? 0 : CompanyProfile.shipping.shippingCharge;
    console.log('shippingCost', shippingCost)
    // Validate and calculate coupon amount
    let couponAmount = 0;
    let appliedCoupon = null;

    if (cupon?.code) {
      const coupon = await CuoponModel.findOne({
        code: cupon.code.trim().toUpperCase(),
        isActive: true,
      });

      if (!coupon) {
        return res.status(404).json({ message: "Invalid or inactive coupon" });
      }

      const now = new Date();
      if (coupon.expiry < now) {
        return res.status(400).json({ message: "Coupon has expired" });
      }

      if (coupon.useCount >= 5) {
        return res.status(400).json({ message: "Coupon usage limit reached" });
      }

      if (totalPrice < coupon.min_Purchase_Amount) {
        return res.status(400).json({
          message: `Minimum purchase amount is ${coupon.min_Purchase_Amount}`,
        });
      }

      if (coupon.category && coupon.category.length > 0) {
        const mainProductIds = await MainProductModel.find({
          subproduct: { $in: ids },
        })
          .select("_id category")
          .lean();

        const usedCategoryIds = mainProductIds.map((mp) =>
          mp.category.toString()
        );
        const allowedCategoryIds = coupon.category.map((c) => c.toString());

        const isValid = usedCategoryIds.some((cat) =>
          allowedCategoryIds.includes(cat)
        );
        if (!isValid) {
          return res.status(400).json({
            message: "Coupon is not valid for selected product categories",
          });
        }
      }

      if (coupon.discountType === "flat") {
        couponAmount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        couponAmount = (totalPrice * coupon.discountValue) / 100;
      }

      couponAmount = Math.round(couponAmount); // Consistent rounding
      appliedCoupon = {
        code: coupon.code,
        amount: couponAmount,
      };
    }

    const serverPaybleAm = totalPrice - couponAmount + shippingCost;

    // Debug logging
    console.log({
      clientAmount: amount,
      totalPrice,
      shippingCost,
      couponAmount,
      serverPaybleAm,
    });

    // Validate client-provided amount
    if (Math.round(amount * 100) !== Math.round(serverPaybleAm * 100)) {
      return res
        .status(400)
        .json({ message: "Amount mismatch. Possible tampering detected." });
    }

    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpayInstance.orders.create(options);
    res.status(200).json({
      orderId: order.id,
      amount: options.amount,
      key: process.env.RAZORPAY_KEY_ID,
      currency: options.currency,
    });
  } catch (error) {
    console.error("Razorpay order creation error:", error);
    res.status(500).json({ message: "Failed to create Razorpay order" });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can get all products." });
    }

    const orders = await OrderModel.find()
      .populate("customer_id", "name email")
      .populate("product.product_id", "sku saleingPrice image")
      .populate("statusHistory.updatedBy", "name")
      .sort({ createdAt: -1 })
      .lean();

    const updatedOrders = orders.map((order) => {
      const history = order.statusHistory || [];
      const lastEntry = history.length ? history[history.length - 1] : null;

      return {
        ...order,
        currentStatus: lastEntry?.status || "N/A",
        latestStatusHistory: lastEntry || null,
      };
    });

    res.status(200).json({
      message: "Orders fetched successfully",
      orders: updatedOrders,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await OrderModel.findById(id)
      .populate("customer_id", "name email")
      .populate("product.product_id", "name sku saleingPrice image title customUrl")
      .populate("statusHistory")
      .lean();

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const history = order.statusHistory || [];
    const lastEntry = history.length ? history[history.length - 1] : null;

    res.status(200).json({
      message: "Order fetched successfully",
      order: {
        ...order,
        currentStatus: lastEntry?.status || "N/A",
        latestStatusHistory: lastEntry || null,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getOrdersByUserId = async (req, res) => {
  try {
    const { customer_id } = req.params;

    const orders = await OrderModel.find({ customer_id })
      .populate("customer_id", "name email")
      .populate("product.product_id", "sku saleingPrice image")
      .populate("statusHistory")
      .lean();

    if (!orders.length) {
      return res.status(404).json({ message: "No orders found for this user" });
    }

    const updatedOrders = orders.map((order) => {
      const history = order.statusHistory || [];
      const lastEntry = history.length ? history[history.length - 1] : null;

      return {
        ...order,
        currentStatus: lastEntry?.status || "N/A",
        latestStatusHistory: lastEntry || null,
      };
    });

    res.json({ orders: updatedOrders });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { order_id } = req.params;
    const { status = "" } = req.body;
    const staffId = req.user?._id;

    if (!staffId)
      return res
        .status(401)
        .json({ message: "Unauthorized: staff ID missing" });

    const allowed = [
      "Pending",
      "Packed",
      "Shipped",
      "OutForDelivery",
      "Delivered",
      "Cancelled",
      "Returned",
    ];
    if (!allowed.includes(status))
      return res.status(400).json({ message: "Invalid status value" });

    const order = await OrderModel.findById(order_id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.status = status;
    order.orderupdatedby = staffId;

    order.statusHistory.push({
      status,
      updatedAt: new Date(),
      updatedBy: staffId,
    });

    await order.save();

    res.json({
      message: "Status updated",
      order: {
        _id: order._id,
        status: order.status,
        updatedAt: order.updatedAt,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.trackOrder = async (req, res) => {
  try {
    const { order_id } = req.params;

    const order = await OrderModel.findById(order_id)
      .select(
        "statusHistory createdAt updatedAt product totalPrice paybleAm address"
      )
      .populate("product.product_id", "name sku saleingPrice");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const latestStatus =
      order.statusHistory?.[order.statusHistory.length - 1]?.status ||
      "Pending";

    res.json({
      orderId: order._id,
      status: latestStatus,
      placedOn: order.createdAt,
      lastUpdated: order.updatedAt,
      products: order.product,
      totalPrice: order.totalPrice,
      paybleAm: order.paybleAm,
      shippingAddress: order.address,
    });
  } catch (err) {
    console.error("Track Order Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { order_id } = req.params;
    const { status = "" } = req.body;
    const staffId = req.user?._id;

    const allowed = ["paid", "refund"];
    if (!allowed.includes(status))
      return res.status(400).json({ message: "Invalid status value" });

    if (!staffId) {
      return res
        .status(401)
        .json({ message: "Unauthorized: staff ID missing" });
    }

    const order = await OrderModel.findById(order_id);
    if (!order) return res.status(404).json({ message: "Order not found" });

    order.paymentStatus = status;

    order.paymentHistory.push({
      status,
      updatedAt: new Date(),
      updatedBy: staffId,
    });

    await order.save();

    const response = {
      _id: order._id,
      paymentStatus: order.paymentStatus,
      updatedAt: order.updatedAt,
    };

    res.json({ message: "Payment status updated", order: response });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.cancelOrderByCustomer = async (req, res) => {
  try {
    const orderId = req.params.order_id;
    const customerId = req.user._id;

    const order = await OrderModel.findOne({
      _id: orderId,
      customer_id: customerId,
    });

    if (!order) {
      return res
        .status(404)
        .json({ message: "Order not found or you are not authorized" });
    }

    if (order.status === "Cancelled") {
      return res.status(400).json({ message: "Order already cancelled" });
    }

    order.status = "Cancelled";
    order.cancelledByCustomer = true;
    order.cancelledAt = new Date();

    order.statusHistory.push({
      status: "Cancelled",
      updatedAt: new Date(),
      updatedBy: customerId,
    });

    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res
        .status(401)
        .json({ message: "Unauthorized: User not found in request" });
    }

    const orders = await OrderModel.find({ customer_id: user._id })
      .populate("customer_id", "name email")
      .populate("product.product_id", "sku saleingPrice image title customUrl")
      .lean();

    if (!orders.length) {
      return res.status(404).json({ message: "No orders found for this user" });
    }

    const updatedOrders = orders.map((order) => {
      const history = order.statusHistory || [];
      const lastEntry = history.length ? history[history.length - 1] : null;

      return {
        ...order,
        currentStatus: lastEntry?.status || "N/A",
        latestStatusHistory: lastEntry || null,
      };
    });

    res.json({ orders: updatedOrders });
  } catch (e) {
    console.error("GetMyOrders Error:", e);
    res.status(500).json({ message: "Server error" });
  }
};
