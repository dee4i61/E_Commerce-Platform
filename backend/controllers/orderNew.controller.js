// const mongoose = require("mongoose");
// const Coupon = require("../models/coupon.model");
// const MainProductModel = require("../models/mainProduct.model");
// const Order = require("../models/order.model");
// const SubProductModel = require("../models/subProduct.model");
// const B2cModel = require("../models/b2c.model");

// exports.createOrder = async (req, res) => {
//     const session = await mongoose.startSession();
//     session.startTransaction();

//     try {
//         console.log('req.body', req.body)
//         const {
//             items = [],
//             shippingAddress,
//             billingAddress,
//             couponCode,
//             paymentInfo,
//             isGift = false,
//             giftMessage = "",
//         } = req.body;

//         const customer_id = req.user?._id;

//         if (!customer_id) return res.status(400).json({ error: "Customer ID is missing." });
//         if (!Array.isArray(items) || items.length === 0)
//             return res.status(400).json({ error: "Order items are required." });
//         if (!shippingAddress || !billingAddress)
//             return res.status(400).json({ error: "Shipping and billing addresses are required." });
//         if (!paymentInfo || !paymentInfo.method)
//             return res.status(400).json({ error: "Payment method is required." });
//         if (paymentInfo.method === "ONLINE" && !paymentInfo.paymentId) {
//             return res.status(400).json({ error: "Payment ID is required for online payment." });
//         }

//         const subProductIds = items.map(i => i.productId);
//         const products = await SubProductModel.find({
//             _id: { $in: subProductIds },
//             isActive: true,
//         }).session(session);

//         if (products.length !== items.length) {
//             return res.status(400).json({ error: "Some sub-products are invalid or inactive." });
//         }

//         // Step 1: Calculate totalAmount
//         let totalAmount = 0;
//         const enrichedItems = items.map(item => {
//             const product = products.find(p => p._id.toString() === item.productId);
//             const pricePerUnit = product.saleingPrice;
//             const quantity = item.quantity;
//             const totalPrice = pricePerUnit * quantity;
//             totalAmount += totalPrice;

//             return {
//                 productId: item.productId,
//                 quantity,
//                 pricePerUnit,
//                 totalPrice,
//             };
//         });

//         // Step 2: Validate and prepare coupon (but don't update useCount yet)
//         let appliedCoupon = null;
//         let discountAmount = 0;
//         let couponGiftProduct = null;
//         let coupon = null;

//         if (couponCode) {
//             coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase(), isActive: true })
//                 .populate("category giftProduct")
//                 .session(session);

//             if (!coupon) return res.status(400).json({ error: "Invalid coupon code." });

//             const now = new Date();
//             if (coupon.expiry < now || coupon.isExpiry || coupon.useCount >= coupon.maxCouponUse) {
//                 return res.status(400).json({ error: "Coupon has expired or exceeded usage limit." });
//             }

//             if (totalAmount < coupon.min_Purchase_Amount) {
//                 return res.status(400).json({
//                     error: `Coupon requires minimum purchase of ₹${coupon.min_Purchase_Amount}.`,
//                 });
//             }

//             const mainProducts = await MainProductModel.find({
//                 subproduct: { $in: subProductIds },
//             })
//                 .select("category subproduct")
//                 .session(session);

//             if (coupon.category.length > 0) {
//                 const matched = mainProducts.some((mainProd) =>
//                     coupon.category.some(couponCatId =>
//                         couponCatId._id.toString() === mainProd.category.toString()
//                     )
//                 );
//                 if (!matched) {
//                     return res.status(400).json({
//                         error: "Coupon is not applicable on selected product categories.",
//                     });
//                 }
//             }

//             // Apply discount
//             if (coupon.discountType === "flat") {
//                 discountAmount = coupon.discountValue;
//             } else if (coupon.discountType === "percentage") {
//                 discountAmount = (totalAmount * coupon.discountValue) / 100;
//             } else if (coupon.discountType === "product") {
//                 couponGiftProduct = coupon.giftProduct;
//             }

//             appliedCoupon = {
//                 code: coupon.code,
//                 discountType: coupon.discountType,
//                 discountValue: coupon.discountValue,
//                 giftProduct: couponGiftProduct?._id || null,
//                 minPurchaseAmount: coupon.min_Purchase_Amount,
//             };
//         }

//         // Step 3: Apply gift product
//         if (couponGiftProduct) {
//             enrichedItems.push({
//                 productId: couponGiftProduct._id,
//                 quantity: 1,
//                 pricePerUnit: 0,
//                 totalPrice: 0,
//             });
//         }

//         // Step 4: Final payable amount and shipping charge conditionally
//         let shippingCharge = 0;
//         if (totalAmount < 999) {
//             shippingCharge = 50;
//         }
//         const subtotal = (totalAmount - discountAmount) + shippingCharge;
//         const payableAmount = Math.max(subtotal, 0);

//         // Step 5: Create order
//         const newOrder = new Order({
//             customer_id,
//             items: enrichedItems,
//             shippingAddress: {
//                 ...shippingAddress,
//                 name: req.user.fullname.firstname + " " + (req.user.fullname.lastname || ""),
//                 phone: req.user.phoneNo,
//                 email: req.user.email,
//             },
//             billingAddress: {
//                 ...billingAddress,
//                 name: req.user.fullname.firstname + " " + (req.user.fullname.lastname || ""),
//                 phone: req.user.phoneNo,
//                 email: req.user.email,
//             },
//             coupons: appliedCoupon || undefined,
//             discountAmount,
//             shippingCharge,
//             totalAmount,
//             payableAmount,
//             paymentInfo: {
//                 paymentId: paymentInfo.method === "COD" ? `COD_${Date.now()}` : paymentInfo.paymentId,
//                 method: paymentInfo.method,
//                 status: paymentInfo.method === "COD" ? "pending" : "success",
//                 paidAt: paymentInfo.method === "COD" ? null : new Date(),
//             },
//             isGift,
//             giftMessage,
//         });

//         await newOrder.save({ session });

//         // Step 6: Update coupon useCount (after order is created)
//         if (coupon) {
//             coupon.useCount += 1;
//             coupon.isExpiry = coupon.useCount >= coupon.maxCouponUse;
//             await coupon.save({ session });
//         }

//         await session.commitTransaction();
//         session.endSession();

//         return res.status(201).json({
//             message: "Order placed successfully",
//             orderId: newOrder._id,
//             totalAmount,
//             discountAmount,
//             shippingCharge,
//             payableAmount,
//         });
//     } catch (error) {
//         await session.abortTransaction();
//         session.endSession();

//         console.error("Create Order Error:", error);

//         // Handle Mongoose validation errors
//         if (error.name === "ValidationError") {
//             const errors = Object.values(error.errors).map(err => err.message);
//             return res.status(400).json({ error: "Validation failed", details: errors });
//         }

//         // Handle invalid ObjectId or cast errors
//         if (error.name === "CastError") {
//             return res.status(400).json({ error: `Invalid value for field ${error.path}` });
//         }

//         // Fallback for all other errors
//         return res.status(500).json({ error: "Something went wrong while placing the order." });
//     }

// };

// exports.cancelOrderByCustomer = async (req, res) => {
//     try {
//         const { orderId } = req.params;
//         const customer_id = req.user?._id;

//         if (!orderId) {
//             return res.status(400).json({ error: "Order ID is required." });
//         }

//         // Find the order by ID and user
//         const order = await Order.findOne({ _id: orderId, customer_id });

//         if (!order) {
//             return res.status(404).json({ error: "Order not found." });
//         }

//         if (order.isCancelled) {
//             return res.status(400).json({ error: "Order has already been cancelled." });
//         }

//         // Disallowed statuses for cancellation
//         const nonCancellableStatuses = ["Shipped", "OutForDelivery", "Delivered"];

//         if (nonCancellableStatuses.includes(order.orderStatus)) {
//             return res.status(400).json({
//                 error: `Order cannot be cancelled because it is already ${order.orderStatus}.`,
//             });
//         }

//         // Update order status
//         order.orderStatus = "Cancelled";
//         order.isCancelled = true;
//         order.cancelledBy = "customer";

//         // Add to status history
//         order.statusHistory.push({
//             status: "Cancelled",
//             userType: "B2c",
//             updatedBy: customer_id, // you can separate userType in schema if needed
//             updatedAt: new Date(),
//         });

//         if (order.paymentInfo.method === "ONLINE") {
//             // Handle online payment cancellation logic here
//             // For example, initiate refund process if applicable
//             order.refundDetails = {
//                 refundStatus: "Pending",
//                 amount: order.payableAmount,
//             };
//         }

//         await order.save();

//         return res.status(200).json({ message: "Order cancelled successfully." });
//     } catch (error) {
//         console.error("Cancel Order Error:", error);
//         return res.status(500).json({ error: "Something went wrong while cancelling the order." });
//     }
// };

// exports.getMyOrders = async (req, res) => {
//     try {
//         const customer_id = req.user?._id;

//         if (!customer_id) {
//             return res.status(400).json({ error: "Customer ID is required." });
//         }

//         // const { page = 1, limit = 10 } = req.query;

//         // const skip = (parseInt(page) - 1) * parseInt(limit);

//         const [orders, totalOrders] = await Promise.all([
//             Order.find({ customer_id })
//                 .sort({ createdAt: -1 })
//                 // .skip(skip)
//                 // .limit(parseInt(limit))
//                 .select("-__v")
//                 .populate("items.productId", "subtitle sku image")
//                 .populate("coupons.giftProduct", "subtitle sku image"),

//             Order.countDocuments({ customer_id }),
//         ]);

//         return res.status(200).json({
//             // count: orders.length,
//             totalOrders,
//             // totalPages: Math.ceil(totalOrders / limit),
//             // currentPage: parseInt(page),
//             orders,
//         });
//     } catch (error) {
//         console.error("Get My Orders Error:", error);
//         return res.status(500).json({ error: "Something went wrong while fetching orders." });
//     }
// };

// exports.getMyOrderById = async (req, res) => {
//     try {
//         const customer_id = req.user?._id;
//         const { orderId } = req.params;

//         if (!orderId) {
//             return res.status(400).json({ error: "Order ID is required." });
//         }

//         const order = await Order.findOne({ _id: orderId, customer_id })
//             .populate("items.productId", "subtitle sku image")
//             .populate("coupons.giftProduct", "subtitle sku image")
//             .populate("statusHistory.updatedBy");

//         if (!order) {
//             return res.status(404).json({ error: "Order not found." });
//         }

//         return res.status(200).json({ order });
//     } catch (error) {
//         console.error("Get Order By ID Error:", error);
//         return res.status(500).json({ error: "Something went wrong while fetching the order." });
//     }
// };

// exports.sendReturnRequest = async (req, res) => {
//     try {
//         const customer_id = req.user?._id;
//         const { orderId } = req.params;
//         const { reason } = req.body;

//         if (!orderId) return res.status(400).json({ error: "Order ID is required." });
//         if (!reason || reason.trim() === "") return res.status(400).json({ error: "Return reason is required." });

//         const order = await Order.findOne({ _id: orderId, customer_id });

//         if (!order) return res.status(404).json({ error: "Order not found." });

//         if (order.orderStatus !== "Delivered") {
//             return res.status(400).json({ error: "Return is only allowed for delivered orders." });
//         }

//         if (order.returns?.status) {
//             return res.status(400).json({ error: "Return request already exists for this order." });
//         }

//         // Update return info
//         order.returns = {
//             reason,
//             status: "requested",
//             pickupDate: null,
//         };

//         order.orderStatus = "Return Requested";

//         order.statusHistory.push({
//             status: "Return Requested",
//             updatedBy: customer_id,
//             userType: "B2c",
//             updatedAt: new Date(),
//         });

//         await order.save();

//         return res.status(200).json({ message: "Return request submitted successfully." });
//     } catch (error) {
//         console.error("Send Return Request Error:", error);
//         return res.status(500).json({ error: "Failed to submit return request." });
//     }
// };

// exports.sendExchangeRequest = async (req, res) => {
//     try {
//         const customer_id = req.user?._id;
//         const { orderId } = req.params;
//         const { itemId, reason } = req.body;

//         if (!orderId || !itemId || !reason) {
//             return res.status(400).json({ error: "Order ID, item ID, new product ID, and reason are required." });
//         }

//         // Check if new product exists and is active
//         // const newProduct = await SubProduct.findOne({ _id: newProductId, isActive: true });
//         // if (!newProduct) {
//         //     return res.status(400).json({ error: "Selected new product for exchange is invalid or inactive." });
//         // }

//         const order = await Order.findOne({ _id: orderId, customer_id });

//         if (!order) return res.status(404).json({ error: "Order not found." });

//         console.log("order::", order)

//         if (order.orderStatus !== "Delivered" && order.orderStatus !== "Exchange Requested") {
//             return res.status(400).json({ error: "Exchange is only allowed for delivered orders." });
//         }

//         const item = order.items.find((i) => i.productId.toString() === itemId);
//         if (!item) {
//             return res.status(400).json({ error: "Item not found in order." });
//         }

//         const alreadyExchanged = order.exchanges?.some(
//             (e) => e.itemId.toString() === itemId && e.status !== "Delivered"
//         );

//         if (alreadyExchanged) {
//             return res.status(400).json({ error: "Exchange already requested for this item." });
//         }

//         // Push new exchange entry
//         order.exchanges.push({
//             itemId,
//             reason,
//             status: "requested",
//         });

//         order.orderStatus = "Exchange Requested";

//         order.statusHistory.push({
//             status: "Exchange Requested",
//             updatedBy: customer_id,
//             userType: "B2c",
//             updatedAt: new Date(),
//         });

//         await order.save();

//         return res.status(200).json({ message: "Exchange request submitted successfully." });
//     } catch (error) {
//         console.error("Send Exchange Request Error:", error);
//         return res.status(500).json({ error: "Failed to submit exchange request." });
//     }
// };

// exports.getAllOrdersAdmin = async (req, res) => {
//     try {
//         const {
//             page = 1,
//             limit = 10,
//             status,
//             customerIdentifier,
//             fromDate,
//             toDate,
//         } = req.query;

//         const query = {};

//         // Filter by order status
//         if (status) {
//             query.orderStatus = status;
//         }

//         // Filter by customer name or email
//         if (customerIdentifier) {
//             const regex = new RegExp(customerIdentifier, 'i'); // case-insensitive
//             const matchedCustomers = await B2cModel.find({
//                 $or: [
//                     { "fullname.firstname": regex },
//                     { "fullname.lastname": regex },
//                     { email: regex }
//                 ]
//             }).select('_id');

//             const customerIds = matchedCustomers.map(c => c._id);
//             if (customerIds.length === 0) {
//                 return res.status(200).json({
//                     totalOrders: 0,
//                     currentPage: parseInt(page),
//                     totalPages: 0,
//                     orders: [],
//                 });
//             }
//             query.customer_id = { $in: customerIds };
//         }

//         // Date range filter
//         if (fromDate || toDate) {
//             query.createdAt = {};
//             if (fromDate) query.createdAt.$gte = new Date(fromDate);
//             if (toDate) query.createdAt.$lte = new Date(toDate);
//         }

//         const skip = (parseInt(page) - 1) * parseInt(limit);

//         const [orders, totalOrders] = await Promise.all([
//             Order.find(query)
//                 .sort({ createdAt: -1 })
//                 .skip(skip)
//                 .limit(parseInt(limit))
//                 .select("-__v")
//                 .populate("customer_id", "fullname email phoneNo")
//                 .populate("items.productId", "subtitle sku image")
//                 .populate("coupons.giftProduct", "subtitle sku image"),
//             Order.countDocuments(query),
//         ]);

//         return res.status(200).json({
//             totalOrders,
//             currentPage: parseInt(page),
//             totalPages: Math.ceil(totalOrders / limit),
//             orders,
//         });
//     } catch (error) {
//         console.error("Admin Get All Orders Error:", error);
//         return res.status(500).json({ error: "Failed to fetch orders." });
//     }
// };

// exports.getOrderByIdAdmin = async (req, res) => {
//     try {
//         const { orderId } = req.params;

//         if (!orderId) return res.status(400).json({ error: "Order ID is required." });

//         const order = await Order.findById(orderId)
//             .select("-__v")
//             .populate("customer_id", "fullname email phoneNo")
//             .populate("items.productId", "subtitle sku image")
//             .populate("coupons.giftProduct", "subtitle sku image")
//             .populate("statusHistory.updatedBy", "fullname email phoneNo phone name")
//             .populate("exchanges.itemId", "subtitle sku image");

//         if (!order) return res.status(404).json({ error: "Order not found." });

//         return res.status(200).json({ order });
//     } catch (error) {
//         console.error("Admin Get Order By ID Error:", error);
//         return res.status(500).json({ error: "Failed to fetch order." });
//     }
// };

// exports.updateOrderStatusByAdmin = async (req, res) => {
//     try {
//         const { orderId } = req.params;
//         const { status, estimatedDelivery } = req.body;
//         const adminId = req.user?._id; // From auth middleware

//         const validStatuses = [
//             "Pending",
//             "Packed",
//             "Shipped",
//             "OutForDelivery",
//             "Delivered",
//             "Cancelled",
//         ];

//         // Validate input
//         if (!orderId || !status) {
//             return res.status(400).json({ error: "Order ID and new status are required." });
//         }

//         if (!validStatuses.includes(status)) {
//             return res.status(400).json({ error: "Invalid order status." });
//         }

//         const order = await Order.findById(orderId);
//         if (!order) return res.status(404).json({ error: "Order not found." });

//         // Avoid redundant updates
//         if (order.orderStatus === status) {
//             return res.status(400).json({ error: "Order already has this status." });
//         }

//         if (order.isCancelled && order.orderStatus !== "Cancelled") {
//             return res.status(400).json({ error: "Cannot update status of a cancelled order." });
//         }

//         // Update main status
//         order.orderStatus = status;

//         // Push to statusHistory
//         order.statusHistory.push({
//             status,
//             updatedBy: adminId,
//             userType: "Staff",
//             updatedAt: new Date(),
//         });

//         // Additional updates based on status
//         if (status === "Cancelled") {
//             order.isCancelled = true;
//             order.cancelledBy = "admin";
//             if (order.paymentInfo.method === "ONLINE") {
//                 // Handle online payment cancellation logic here
//                 // For example, initiate refund process if applicable
//                 order.refundDetails = {
//                     refundStatus: "Pending",
//                     amount: order.payableAmount,
//                 };
//             }
//         }

//         if (status === "Delivered") {
//             order.deliveredAt = new Date();
//         }

//         if (estimatedDelivery) {
//             order.estimatedDelivery = new Date(estimatedDelivery);
//         }

//         await order.save();

//         return res.status(200).json({
//             message: `Order status updated to '${status}'`,
//             orderId: order._id,
//         });
//     } catch (error) {
//         console.error("Admin Update Order Status Error:", error);
//         return res.status(500).json({ error: "Failed to update order status." });
//     }
// };

// exports.handleReturnRequestByAdmin = async (req, res) => {
//     try {
//         const adminId = req.user?._id; // Must be from authenticated admin
//         const { orderId } = req.params;
//         const { action, pickupDate, refundAmount, refundMethod, refundTo } = req.body;

//         // Validate input
//         if (!orderId || !action) {
//             return res.status(400).json({ error: "Order ID and action are required." });
//         }

//         const allowedActions = ["approve", "picked_up", "refunded"];
//         if (!allowedActions.includes(action)) {
//             return res.status(400).json({ error: "Invalid return action." });
//         }

//         const order = await Order.findById(orderId);
//         if (!order) return res.status(404).json({ error: "Order not found." });

//         if (!order.returns || !order.returns.status) {
//             return res.status(400).json({ error: "No return request found on this order." });
//         }

//         let update = {};
//         const historyEntry = {
//             updatedBy: adminId,
//             userType: "Staff",
//             updatedAt: new Date(),
//         };

//         switch (action) {
//             case "approve":
//                 if (order.returns.status !== "requested") {
//                     return res.status(400).json({ error: "Only requested returns can be approved." });
//                 }

//                 order.returns.status = "approved";
//                 if (pickupDate) order.returns.pickupDate = new Date(pickupDate);
//                 // order.orderStatus = "Returned";
//                 historyEntry.status = "Returned";
//                 break;

//             case "picked_up":
//                 if (order.returns.status !== "approved") {
//                     return res.status(400).json({ error: "Only approved returns can be picked up." });
//                 }

//                 order.returns.status = "picked_up";
//                 historyEntry.status = "Returned";
//                 break;

//             case "refunded":
//                 if (order.returns.status !== "picked_up") {
//                     return res.status(400).json({ error: "Only picked up returns can be refunded." });
//                 }

//                 // Validation for refund fields
//                 if (!refundAmount || !refundMethod || !refundTo) {
//                     return res.status(400).json({ error: "Refund details are required." });
//                 }

//                 order.returns.status = "refunded";
//                 order.isRefunded = true;
//                 order.refundDetails = {
//                     date: new Date(),
//                     amount: refundAmount,
//                     method: refundMethod,
//                     refundStatus: "Refunded",
//                     refundTo,
//                 };
//                 historyEntry.status = "Returned";
//                 order.orderStatus = "Returned";
//                 break;
//         }

//         order.statusHistory.push(historyEntry);
//         await order.save();

//         return res.status(200).json({
//             message: `Return action '${action}' applied successfully.`,
//             status: order.returns.status,
//         });
//     } catch (error) {
//         console.error("Admin Handle Return Error:", error);
//         return res.status(500).json({ error: "Failed to update return status." });
//     }
// };

// exports.handleExchangeRequestByAdmin = async (req, res) => {
//   try {
//     const adminId = req.user?._id;
//     const { orderId, itemId } = req.params;
//     const { action, pickupdate } = req.body;

//     console.log("adction",action)

//     if (!orderId || !itemId || !action) {
//       return res.status(400).json({ error: "Order ID, item ID, and action are required." });
//     }

//     const validActions = [
//       "approved",
//       "picked_up",
//       "shipped",
//       "outForDelivery",
//       "delivered",
//     ];

//     if (!validActions.includes(action)) {
//       return res.status(400).json({ error: "Invalid exchange action." });
//     }

//     const order = await Order.findById(orderId);
//     if (!order) {
//       return res.status(404).json({ error: "Order not found." });
//     }

//     const exchange = order.exchanges.find(
//       (e) => e.itemId.toString() === itemId
//     );

//     if (!exchange) {
//       return res.status(404).json({ error: "Exchange item not found." });
//     }

//     const currentStatus = exchange.status;
//     const now = new Date();

//     // Define valid transition logic
//     const transitionMap = {
//       requested: "approved",
//       approved: "picked_up",
//       picked_up: "shipped",
//       shipped: "outForDelivery",
//       outForDelivery: "delivered",
//     };

//     const expectedNext = transitionMap[currentStatus];

//     if (currentStatus === "delivered") {
//       return res.status(400).json({ error: "Item already delivered. No further transitions allowed." });
//     }

//     if (expectedNext !== action) {
//       return res.status(400).json({
//         error: `Invalid transition. Current status is '${currentStatus}', expected next is '${expectedNext}', but received '${action}'.`,
//       });
//     }

//     // Switch-case to handle status updates and timestamps
//     switch (action) {
//       case "approved":
//         exchange.status = "approved";
//         if(pickupdate) exchange.pickupDate = new Date(pickupdate);
//         break;

//       case "picked_up":
//         exchange.status = "picked_up";
//         exchange.pickedUpDate = now;
//         break;

//       case "shipped":
//         exchange.status = "shipped";
//         exchange.exchangeShippedDate = now;
//         break;

//       case "outForDelivery":
//         exchange.status = "outForDelivery";
//         break;

//       case "delivered":
//         exchange.status = "delivered";
//         exchange.exchangeDeliveredDate = now;
//         break;

//       default:
//         return res.status(400).json({ error: "Unhandled exchange action." });
//     }

//     // Update order status
//     const allDelivered = order.exchanges.every(e => e.status === "delivered");
//     order.orderStatus = allDelivered ? "Exchange" : "Exchange Requested";

//     // Push to status history
//     order.statusHistory.push({
//       status: "Exchange",
//       updatedBy: adminId,
//       userType: "Staff",
//       updatedAt: now,
//     });

//     await order.save();

//     return res.status(200).json({
//       message: `Exchange status updated to '${action}' successfully.`,
//       exchangeStatus: exchange.status,
//     });

//   } catch (error) {
//     console.error("Exchange update error:", error);
//     return res.status(500).json({ error: "Internal server error while handling exchange request." });
//   }
// };

// exports.initiateRefund = async (req, res) => {
//     try {
//         const { orderId } = req.params;
//         const { method, refundTo } = req.body;

//         if (!method || !["Account", "UPI"].includes(method)) {
//             return res.status(400).json({ error: "Invalid or missing refund method. Must be 'Account' or 'UPI'." });
//         }

//         if (!refundTo || typeof refundTo !== "string" || refundTo.trim().length < 4) {
//             return res.status(400).json({ error: "Invalid or missing 'refundTo' details." });
//         }

//         const order = await Order.findById(orderId);

//         if (!order) {
//             return res.status(404).json({ error: "Order not found." });
//         }

//         // if (!order.isCancelled) {
//         //     return res.status(400).json({ error: "Refund can only be initialized for cancelled orders." });
//         // }

//         if (order.isRefunded) {
//             return res.status(400).json({ error: "Refund already processed for this order." });
//         }

//         if(order.paymentInfo.method !== "ONLINE" || order.paymentInfo.status !== "success") {
//             return res.status(400).json({ error: "Refund can only be initiated for successful online payment orders." });
//         }

//         // if (order.refundDetails && order.refundDetails.refundStatus === "Pending") {
//         //     return res.status(400).json({ error: "Refund is already initiated and pending." });
//         // }

//         // Initialize refund
//         order.refundDetails = {
//             date: new Date(),
//             amount: order.payableAmount,
//             refundStatus: "Pending",
//             method,
//             refundTo,
//         };

//         await order.save();

//         return res.status(200).json({
//             message: "Refund initialized successfully.",
//             refundDetails: order.refundDetails,
//         });
//     } catch (error) {
//         console.error("Refund initiation error:", error);
//         return res.status(500).json({ error: "Server error while initiating refund." });
//     }
// };

// exports.completeRefund = async (req, res) => {
//     try {
//         const { orderId } = req.params;

//         const order = await Order.findById(orderId);

//         if (!order) {
//             return res.status(404).json({ error: "Order not found." });
//         }

//         if (!order.refundDetails || order.refundDetails.refundStatus !== "Pending" || !order.refundDetails.refundTo || !order.refundDetails.method) {
//             return res.status(400).json({ error: "Refund has not been initiated or is already completed." });
//         }

//         if (order.isRefunded) {
//             return res.status(400).json({ error: "Order is already marked as refunded." });
//         }

//         order.isRefunded = true;
//         order.refundDetails.refundStatus = "Refunded";
//         order.refundDetails.date = new Date();

//         await order.save();

//         return res.status(200).json({
//             message: "Refund completed successfully.",
//             refundDetails: order.refundDetails,
//         });
//     } catch (error) {
//         console.error("Refund completion error:", error);
//         return res.status(500).json({ error: "Server error while completing refund." });
//     }
// };

require("dotenv").config();
const mongoose = require("mongoose");
const Coupon = require("../models/coupon.model");
const MainProductModel = require("../models/mainProduct.model");
const CompanyProfile = require("../models/companyProfile.model");
const Order = require("../models/order.model");
const SubProductModel = require("../models/subProduct.model");
const B2cModel = require("../models/b2c.model");
const sendEmail = require("../utils/sendMail");
const {
  createBlueDartShipment,
  cancelBlueDartShipment,
  trackBlueDartOrder,
} = require("../utils/blueDart");
const { sendSMS } = require("../utils/sendSMS");

exports.createOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const {
      items = [],
      shippingAddress,
      billingAddress,
      couponCode,
      paymentInfo,
      isGift = false,
      giftMessage = "",
    } = req.body;

    const customer_id = req.user?._id;
    const customer_phone = req.user?.phoneNo;
    if (!req.user?.email) {
      return res.status(400).json({
        error: "Please update your profile with a valid email before checkout.",
        warning: true,
      });
    }

    if (!customer_id)
      return res.status(400).json({ error: "Customer ID is missing." });
    if (!Array.isArray(items) || items.length === 0)
      return res.status(400).json({ error: "Order items are required." });
    if (!shippingAddress || !billingAddress)
      return res
        .status(400)
        .json({ error: "Shipping and billing addresses are required." });
    if (!paymentInfo || !paymentInfo.method)
      return res.status(400).json({ error: "Payment method is required." });
    if (paymentInfo.method === "ONLINE" && !paymentInfo.paymentId) {
      return res
        .status(400)
        .json({ error: "Payment ID is required for online payment." });
    }

    const subProductIds = items.map((i) => i.productId);
    const products = await SubProductModel.find({
      _id: { $in: subProductIds },
      isActive: true,
    }).session(session);

    if (products.length !== items.length) {
      return res
        .status(400)
        .json({ error: "Some sub-products are invalid or inactive." });
    }

    let totalAmount = 0;
    const enrichedItems = items.map((item) => {
      const product = products.find((p) => p._id.toString() === item.productId);
      const pricePerUnit = product.saleingPrice;
      const quantity = item.quantity;
      const totalPrice = pricePerUnit * quantity;
      totalAmount += totalPrice;

      return {
        productId: item.productId,
        quantity,
        pricePerUnit,
        totalPrice,
      };
    });

    let appliedCoupon = null;
    let discountAmount = 0;
    let couponGiftProduct = null;
    let coupon = null;

    if (couponCode) {
      coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase(),
        isActive: true,
      })
        .populate("category giftProduct")
        .session(session);

      if (!coupon)
        return res.status(400).json({ error: "Invalid coupon code." });

      const now = new Date();
      if (
        coupon.expiry < now ||
        coupon.isExpiry ||
        coupon.useCount >= coupon.maxCouponUse
      ) {
        return res
          .status(400)
          .json({ error: "Coupon has expired or exceeded usage limit." });
      }

      const userCount = coupon.userUsage.filter(u => u.userId.equals(customer_id)).length;
      if (userCount >= coupon.maxUsePerUser) {
        return res.status(400).json({ error: "You have reached the usage limit for this coupon." });
      }

      if (totalAmount < coupon.min_Purchase_Amount) {
        return res.status(400).json({
          error: `Coupon requires minimum purchase of ₹${coupon.min_Purchase_Amount}.`,
        });
      }

      const mainProducts = await MainProductModel.find({
        subproduct: { $in: subProductIds },
      })
        .select("category subproduct")
        .session(session);

      if (coupon.category.length > 0) {
        const matched = mainProducts.some((mainProd) =>
          coupon.category.some(
            (couponCatId) =>
              couponCatId._id.toString() === mainProd.category.toString()
          )
        );
        if (!matched) {
          return res.status(400).json({
            error: "Coupon is not applicable on selected product categories.",
          });
        }
      }

      if (coupon.discountType === "flat") {
        discountAmount = coupon.discountValue;
      } else if (coupon.discountType === "percentage") {
        discountAmount = (totalAmount * coupon.discountValue) / 100;
      } else if (coupon.discountType === "product") {
        couponGiftProduct = coupon.giftProduct;
      }

      appliedCoupon = {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        giftProduct: couponGiftProduct?._id || null,
        minPurchaseAmount: coupon.min_Purchase_Amount,
      };
    }

    if (couponGiftProduct) {
      enrichedItems.push({
        productId: couponGiftProduct._id,
        quantity: 1,
        pricePerUnit: 0,
        totalPrice: 0,
      });
    }

    let shippingCharge = 0;
    const company = await CompanyProfile.findOne();
    if (company && totalAmount < company.shipping.minAmount) {
      shippingCharge = company.shipping.shippingCharge;
    }

    const subtotal = totalAmount - discountAmount + shippingCharge;
    const payableAmount = Math.max(subtotal, 0);

    const newOrder = new Order({
      customer_id,
      items: enrichedItems,
      shippingAddress: {
        ...shippingAddress,
        name:
          req.user.fullname.firstname +
          " " +
          (req.user.fullname.lastname || ""),
        phone: req.user.phoneNo,
        email: req.user.email,
      },
      billingAddress: {
        ...billingAddress,
        name:
          req.user.fullname.firstname +
          " " +
          (req.user.fullname.lastname || ""),
        phone: req.user.phoneNo,
        email: req.user.email,
      },
      coupons: appliedCoupon || undefined,
      discountAmount,
      shippingCharge,
      totalAmount,
      payableAmount,
      paymentInfo: {
        paymentId:
          paymentInfo.method === "COD"
            ? `COD_${Date.now()}`
            : paymentInfo.paymentId,
        method: paymentInfo.method,
        status: paymentInfo.method === "COD" ? "pending" : "success",
        paidAt: paymentInfo.method === "COD" ? null : new Date(),
      },
      isGift,
      giftMessage,
    });

    await newOrder.save({ session });

    if (coupon) {
      coupon.useCount += 1;
      coupon.userUsage.push({
        userId: customer_id,
        usedAt: new Date(),
      });
      coupon.isExpiry = coupon.useCount >= coupon.maxCouponUse;
      await coupon.save({ session });
    }

    await session.commitTransaction();

    const companyName = company?.companyName || "Our Company";

    const productDetailsHtml = enrichedItems
      .map((p) => `<li>${p.sku} (x${p.quantity}) - ₹${p.totalPrice}</li>`)
      .join("");

    // Order confirmation email
    const emailContent = `
      <h2>Order Confirmation</h2>
      <p>Thank you for your order, ${req.user.fullname.firstname}!</p>
        <p>Thank you for shopping with <b>${companyName}</b>.</p>  
      <p><b>Order ID:</b> ${newOrder._id}</p>
      <p><b>Products:</b></p>
      <ul>${productDetailsHtml}</ul>
      <p><b>Total Amount:</b> ₹${payableAmount}</p>
      <p>We’ll notify you once your order is shipped.</p>
    `;

    try {
     await sendEmail(req.user.email, "Your Order Confirmation", emailContent);
    } catch (mailErr) {
     console.error("Order placed but email failed:", mailErr);
    }

    try {
      await sendSMS(
        `Dear Customer, your order ${newOrder._id} has been placed successfully with Dilbahars. We will update you on next steps. Thank you!`,
        customer_phone,
        "1007612630842295016"
      );
    } catch (smsErr) {
      console.error("Faild to send approval sms::", smsErr);
    }

    return res.status(201).json({
      message: "Order placed successfully",
      orderId: newOrder._id,
      totalAmount,
      discountAmount,
      shippingCharge,
      payableAmount,
    });
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    console.error("Create Order Error:", error);

    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res
        .status(400)
        .json({ error: "Validation failed", details: errors });
    }

    if (error.name === "CastError") {
      return res
        .status(400)
        .json({ error: `Invalid value for field ${error.path}` });
    }

    return res
      .status(500)
      .json({ error: "Something went wrong while placing the order." });
  } finally {
    session.endSession();
  }
};

exports.cancelOrderByCustomer = async (req, res) => {
  try {
    const { orderId } = req.params;
    const customer_id = req.user?._id;
    const customer_phone = req.user?.phoneNo;
    const { cancelReason, customCancelReason } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: "Order ID is required." });
    }

    if (!cancelReason) {
      return res.status(400).json({ error: "Cancel reason is required." });
    }

    if (cancelReason === "Other" && !customCancelReason) {
      return res
        .status(400)
        .json({
          error: "Custom cancel reason is required when 'Other' is selected.",
        });
    }

    const order = await Order.findOne({ _id: orderId, customer_id });
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (order.isCancelled) {
      return res
        .status(400)
        .json({ error: "Order has already been cancelled." });
    }

    const nonCancellableStatuses = ["Shipped", "OutForDelivery", "Delivered"];
    if (nonCancellableStatuses.includes(order.orderStatus)) {
      return res.status(400).json({
        error: `Order cannot be cancelled because it is already ${order.orderStatus}.`,
      });
    }

    if (order.blueDart?.awbNumber) {
      const cancelResult = await cancelBlueDartShipment(
        order.blueDart.awbNumber
      );
      if (!cancelResult.success) {
        return res
          .status(500)
          .json({ error: "Failed to cancel BlueDart shipment." });
      }
      order.blueDart.status = "Cancelled";
    }

    order.orderStatus = "Cancelled";
    order.isCancelled = true;
    order.cancelledBy = "customer";
    order.cancelReason = cancelReason;
    order.customCancelReason =
      cancelReason === "Other" ? customCancelReason : null;

    order.statusHistory.push({
      status: "Cancelled",
      userType: "B2c",
      updatedBy: customer_id,
      updatedAt: new Date(),
    });

    if (order.paymentInfo.method === "ONLINE") {
      order.refundDetails = {
        refundStatus: "Pending",
        amount: order.payableAmount,
      };
    }

    await order.save();

    try {
      await sendSMS(
        `Your order ${orderId} has been cancelled as per your request. – Dilbahars`,
        customer_phone,
        "1007372790444332406"
      );
    } catch (smsErr) {
      console.error("Faild to send approval sms::", smsErr);
    }

    return res.status(200).json({ message: "Order cancelled successfully." });
  } catch (error) {
    console.error("Cancel Order Error:", error);
    return res
      .status(500)
      .json({ error: "Something went wrong while cancelling the order." });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const customer_id = req.user?._id;

    if (!customer_id) {
      return res.status(400).json({ error: "Customer ID is required." });
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find({ customer_id })
        .sort({ createdAt: -1 })
        .select("-__v")
        .populate({path:"items.productId", select: "subtitle sku image tax", populate: {path: "mainProduct",select:"customUrl"}})
        .populate({path: "coupons.giftProduct", select:  "subtitle sku image tax",populate: {path: "mainProduct",select:"customUrl"}}),
      Order.countDocuments({ customer_id }),
    ]);

    return res.status(200).json({
      totalOrders,
      orders,
    });
  } catch (error) {
    console.error("Get My Orders Error:", error);
    return res
      .status(500)
      .json({ error: "Something went wrong while fetching orders." });
  }
};

exports.getMyOrderById = async (req, res) => {
  try {
    const customer_id = req.user?._id;
    const { orderId } = req.params;

    if (!orderId) {
      return res.status(400).json({ error: "Order ID is required." });
    }

    const order = await Order.findOne({ _id: orderId, customer_id })
  .populate({
    path: "items.productId",
    select: "subtitle sku image tax mainProduct",
    populate: {
      path: "mainProduct",
      model: "MainProduct",
      select: "customUrl"
    }
  })
  .populate("coupons.giftProduct", "subtitle sku image tax")
  .populate("statusHistory.updatedBy");


    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    let tracking = null;
    if (order.blueDart?.awbNumber) {
      const trackResult = await trackBlueDartOrder(order.blueDart.awbNumber);
      if (trackResult.success) {
        order.blueDart.status = trackResult.data.status;
        await order.save();
        tracking = {
          awbNumber: trackResult.data.awbNumber,
          status: trackResult.data.status,
          scanDetails: trackResult.data.scanDetails,
        };
      }
    }

    return res.status(200).json({ order, tracking });
  } catch (error) {
    console.error("Get Order By ID Error:", error);
    return res
      .status(500)
      .json({ error: "Something went wrong while fetching the order." });
  }
};

exports.sendReturnRequest = async (req, res) => {
  try {
    const customer_id = req.user?._id;
    const { orderId } = req.params;
    const { reason } = req.body;

    if (!orderId)
      return res.status(400).json({ error: "Order ID is required." });
    if (!reason || reason.trim() === "")
      return res.status(400).json({ error: "Return reason is required." });

    const order = await Order.findOne({ _id: orderId, customer_id });
    if (!order) return res.status(404).json({ error: "Order not found." });

    if (order.orderStatus !== "Delivered") {
      return res
        .status(400)
        .json({ error: "Return is only allowed for delivered orders." });
    }

    if (order.returns?.status) {
      return res
        .status(400)
        .json({ error: "Return request already exists for this order." });
    }

    order.returns = {
      reason,
      status: "requested",
      pickupDate: null,
    };

    order.orderStatus = "Return Requested";

    order.statusHistory.push({
      status: "Return Requested",
      updatedBy: customer_id,
      userType: "B2c",
      updatedAt: new Date(),
    });

    await order.save();

    console.log(order, "order");

    return res
      .status(200)
      .json({ message: "Return request submitted successfully." });
  } catch (error) {
    console.error("Send Return Request Error:", error);
    return res.status(500).json({ error: "Failed to submit return request." });
  }
};

exports.getAllOrdersAdmin = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      customerIdentifier,
      fromDate,
      toDate,
    } = req.query;

    const query = {};

    if (status) {
      query.orderStatus = status;
    }

    if (customerIdentifier) {
      const regex = new RegExp(customerIdentifier, "i");
      const matchedCustomers = await B2cModel.find({
        $or: [
          { "fullname.firstname": regex },
          { "fullname.lastname": regex },
          { email: regex },
        ],
      }).select("_id");

      const customerIds = matchedCustomers.map((c) => c._id);
      if (customerIds.length === 0) {
        return res.status(200).json({
          totalOrders: 0,
          currentPage: parseInt(page),
          totalPages: 0,
          orders: [],
        });
      }
      query.customer_id = { $in: customerIds };
    }

    if (fromDate || toDate) {
      query.createdAt = {};
      if (fromDate) query.createdAt.$gte = new Date(fromDate);
      if (toDate) query.createdAt.$lte = new Date(toDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [orders, totalOrders] = await Promise.all([
      Order.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select("-__v")
        .populate("customer_id", "fullname email phoneNo")
        .populate("items.productId", "subtitle sku image tax")
        .populate("coupons.giftProduct", "subtitle sku image tax "),
      Order.countDocuments(query),
    ]);

    return res.status(200).json({
      totalOrders,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalOrders / limit),
      orders,
    });
  } catch (error) {
    console.error("Admin Get All Orders Error:", error);
    return res.status(500).json({ error: "Failed to fetch orders." });
  }
};

exports.getOrderByIdAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId)
      return res.status(400).json({ error: "Order ID is required." });

    const order = await Order.findById(orderId)
      .select("-__v")
      .populate("customer_id", "fullname email phoneNo")
      .populate("items.productId", "subtitle sku image")
      .populate("coupons.giftProduct", "subtitle sku image tax")
      .populate("statusHistory.updatedBy", "fullname email phoneNo phone name")
      .populate("exchanges.itemId", "subtitle sku image tax");

    if (!order) return res.status(404).json({ error: "Order not found." });

    let tracking = null;
    if (order.blueDart?.awbNumber) {
      const trackResult = await trackBlueDartOrder(order.blueDart.awbNumber);
      if (trackResult.success) {
        order.blueDart.status = trackResult.data.status;
        await order.save();
        tracking = {
          awbNumber: trackResult.data.awbNumber,
          status: trackResult.data.status,
          scanDetails: trackResult.data.scanDetails,
        };
      }
    }

    return res.status(200).json({ order, tracking });
  } catch (error) {
    console.error("Admin Get Order By ID Error:", error);
    return res.status(500).json({ error: "Failed to fetch order." });
  }
};

exports.updateOrderStatusByAdmin = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, estimatedDelivery, dimensions } = req.body;
    const adminId = req.user?._id;
    console.log("Request::", req.body);

    const validStatuses = [
      "Pending",
      "Packed",
      "Shipped",
      "OutForDelivery",
      "Delivered",
      "Cancelled",
    ];

    if (!orderId || !status) {
      return res
        .status(400)
        .json({ error: "Order ID and new status are required." });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid order status." });
    }

    const order = await Order.findById(orderId).populate(
      "customer_id",
      "email name"
    );
    if (!order) return res.status(404).json({ error: "Order not found." });

    if (order.orderStatus === status) {
      return res.status(400).json({ error: "Order already has this status." });
    }

    if (order.isCancelled && status !== "Cancelled") {
      return res
        .status(400)
        .json({ error: "Cannot update status of a cancelled order." });
    }

    if (status === "Shipped" && !order.blueDart?.awbNumber) {
      if (
        !dimensions ||
        typeof dimensions.length !== "number" ||
        typeof dimensions.breadth !== "number" ||
        typeof dimensions.height !== "number" ||
        typeof dimensions.actualWeight !== "number"
      ) {
        return res.status(400).json({
          error: "Dimensions are required when marking order as 'Shipped'.",
        });
      }

      order.dimensions = {
        length: dimensions.length,
        breadth: dimensions.breadth,
        height: dimensions.height,
        actualWeight: dimensions.actualWeight,
      };
      order.bookingDate = new Date();
      const shipmentResult = await createBlueDartShipment(order);
      console.log("shipmentResult", shipmentResult);
      if (shipmentResult.success) {
        order.blueDart = {
          status: "Booked",
          awbNumber: shipmentResult.awb,
          ClusterCode: shipmentResult?.data?.GenerateWayBillResult?.ClusterCode,
          DestinationLocation:
            shipmentResult?.data?.GenerateWayBillResult?.DestinationLocation,
          DestinationArea:
            shipmentResult?.data?.GenerateWayBillResult?.DestinationArea,
          TokenNumber: shipmentResult?.data?.GenerateWayBillResult?.TokenNumber,
          ReferenceNo: shipmentResult?.data?.GenerateWayBillResult?.CCRCRDREF,
        };
      } else {
        return res.status(shipmentResult.error?.status || 500).json({
          error:
            shipmentResult.error?.message ||
            "Failed to create BlueDart shipment.",
        });
      }
    }

    if (status === "Cancelled" && order.blueDart?.awbNumber) {
      const cancelResult = await cancelBlueDartShipment(
        order.blueDart.awbNumber
      );
      if (!cancelResult.success) {
        return res
          .status(500)
          .json({ error: "Failed to cancel BlueDart shipment." });
      }
      order.blueDart.status = "Cancelled";
    }

    order.orderStatus = status;

    order.statusHistory.push({
      status,
      updatedBy: adminId,
      userType: "Staff",
      updatedAt: new Date(),
    });

    if (status === "Delivered") {
      order.deliveredAt = new Date();
      if (order.blueDart) order.blueDart.status = "Delivered";
    }

    if (estimatedDelivery) {
      order.estimatedDelivery = new Date(estimatedDelivery);
    }

    if (status === "Cancelled") {
      order.isCancelled = true;
      order.cancelledBy = "admin";
      if (order.paymentInfo.method === "ONLINE") {
        order.refundDetails = {
          refundStatus: "Pending",
          amount: order.payableAmount,
        };
      }
    }

    await order.save();

    //  Send email only when status is Shipped or Delivered
    if (["Shipped", "Delivered"].includes(status) && order.customer_id?.email) {
      try {
        await sendEmail(
          order.customer_id.email,
          `Your order has been ${status}`,
          `<p>Hello ${order.customer_id.name || "Customer"},</p>
           <p>Your order <b>${order._id}</b> has been <b>${status}</b>.</p>
           ${
             status === "Shipped"
               ? `<p>AWB Number: ${
                   order.blueDart?.awbNumber || "Not Available"
                 }</p>`
               : ""
           }
           <p>Thank you for shopping with us!</p>`
        );
      } catch (err) {
        console.error("Failed to send status email:", err);
      }
    }

   
 

    try {
      const res = await sendSMS(
        `Your Dilbahars order ${order._id} is ${status}. Thank you for shopping with us!`,
        order.shippingAddress.phone,
        "1007304645447042710"
      );
      console.log("smsres::",res)
    } catch (smsErr) {
      console.error("Faild to send approval sms::", smsErr);
    }

    return res.status(200).json({
      message: `Order status updated to '${status}'`,
      orderId: order._id,
    });
  } catch (error) {
    console.error("Admin Update Order Status Error:", error);
    return res
      .status(500)
      .json({ error: error || "Failed to update order status." });
  }
};

exports.handleReturnRequestByAdmin = async (req, res) => {
  try {
    const adminId = req.user?._id;
    const { orderId } = req.params;
    const { action, pickupDate, refundAmount, refundMethod, refundTo } =
      req.body;

    // console.log("Request::", req.body);

    if (!orderId || !action) {
      return res
        .status(400)
        .json({ error: "Order ID and action are required." });
    }

    const allowedActions = ["approve", "picked_up", "refunded"];
    if (!allowedActions.includes(action)) {
      return res.status(400).json({ error: "Invalid return action." });
    }

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ error: "Order not found." });

    if (!order.returns || !order.returns.status) {
      return res
        .status(400)
        .json({ error: "No return request found on this order." });
    }

    // Prevent invalid transitions
    if (action === "approve" && order.returns.status !== "requested") {
      return res
        .status(400)
        .json({ error: "Only requested returns can be approved." });
    }
    if (action === "picked_up" && order.returns.status !== "approved") {
      return res
        .status(400)
        .json({ error: "Only approved returns can be picked up." });
    }
    if (action === "refunded" && order.returns.status !== "picked_up") {
      return res
        .status(400)
        .json({ error: "Only picked up returns can be refunded." });
    }

    // History entry template
    const historyEntry = {
      status: null, // to be filled per action
      updatedBy: adminId,
      userType: "Staff",
      updatedAt: new Date(),
    };

    switch (action) {
      case "approve":
        order.returns.status = "approved";
        if (pickupDate) order.returns.pickupDate = new Date(pickupDate);

        const company = await CompanyProfile.findOne();
        if (!company) {
          return res.status(500).json({ error: "Company profile not found." });
        }

        const reverseShipmentResult = await createBlueDartShipment(
          {
            ...order.toObject(),
            shippingAddress: {
              name: order.shippingAddress.name,
              addressLine1: order.shippingAddress.addressLine1,
              city: order.shippingAddress.city,
              state: order.shippingAddress.state,
              pincode: order.shippingAddress.pincode,
              phone: order.shippingAddress.phone,
              email: order.shippingAddress.email,
            },
          },
          {
            isReturn: true,
            returnPickupFrom: {
              name: order.shippingAddress.name,
              addressLine1: order.shippingAddress.addressLine1,
              city: order.shippingAddress.city,
              state: order.shippingAddress.state,
              pincode: order.shippingAddress.pincode,
              phone: order.shippingAddress.phone,
              email: order.shippingAddress.email,
            },
            returnDeliverTo: {
              name: company?.companyName,
              addressLine1: company?.address.street,
              city: company?.address.city,
              state: company?.address.state,
              pincode: company?.address.pincode,
              phone: company?.phoneNo,
              email: company?.email,
            },
          }
        );

     

        if (reverseShipmentResult.success) {
          order.blueDart = {
            status: "Pickup Scheduled",
            awbNumber: reverseShipmentResult.awb,
            ClusterCode:
              reverseShipmentResult?.data?.GenerateWayBillResult?.ClusterCode,
            DestinationLocation:
              reverseShipmentResult?.data?.GenerateWayBillResult
                ?.DestinationLocation,
            DestinationArea:
              reverseShipmentResult?.data?.GenerateWayBillResult
                ?.DestinationArea,
            TokenNumber:
              reverseShipmentResult?.data?.GenerateWayBillResult?.TokenNumber,
            ReferenceNo:
              reverseShipmentResult?.data?.GenerateWayBillResult?.CCRCRDREF,
          };
        } else {
          const errObj = reverseShipmentResult.error || {};
          const statusCode =
            typeof errObj.status === "number" && errObj.status >= 400
              ? errObj.status
              : 500;
          const message =
            errObj.message || "Failed to create BlueDart reverse shipment.";

          console.error(
            "BlueDart reverse shipment failed:",
            JSON.stringify(errObj)
          );

          return res.status(statusCode).json({
            error: message,
            ...(errObj.details ? { details: errObj.details } : {}),
          });
        }

        historyEntry.status = "Returned";

        try {
          await sendEmail(
            order.shippingAddress.email,
            "Return Approved",
            `Hello ${order.shippingAddress.name},<br><br>
     Your return request for order ${order._id} has been approved. 
     Pickup has been scheduled.<br><br>Thank you.`
          );
        } catch (emailErr) {
          console.error("Failed to send approval email:", emailErr);
        }

        try {
          await sendSMS(
            `Your return request for order ${order._id} has been approved. Our team will process it shortly. -Dilbahars`,
            order.shippingAddress.phone,
            "1007138128473269301"
          );
        } catch (smsErr) {
          console.error("Faild to send approval sms::", smsErr);
        }

        break;

      case "picked_up":
        order.returns.status = "picked_up";
        order.blueDart = order.blueDart || {};
        order.blueDart.status = "Picked Up";
        historyEntry.status = "Returned";
        break;

      case "refunded":
        if (!refundAmount || !refundMethod || !refundTo) {
          return res
            .status(400)
            .json({ error: "Refund details are required." });
        }
        order.returns.status = "refunded";
        order.isRefunded = true;
        order.refundDetails = {
          date: new Date(),
          amount: refundAmount,
          method: refundMethod,
          refundStatus: "Refunded",
          refundTo,
        };
        order.blueDart = order.blueDart || {};
        order.blueDart.status = "Returned";
        order.orderStatus = "Returned";
        historyEntry.status = "Returned";
        break;
    }

    order.statusHistory.push(historyEntry);
    await order.save();

    return res.status(200).json({
      message: `Return action '${action}' applied successfully.`,
      orderId: order._id,
      status: order.returns.status,
    });
  } catch (error) {
    console.error("Admin Handle Return Error:", error);
    return res.status(500).json({
      error: "Failed to update return status.",
      details: error?.message || error,
    });
  }
};

exports.trackOrder = async (req, res) => {
  try {
    console.log("req.params", req.params);
    const { orderId } = req.params;
    const customer_id = req.user?._id;

    if (!orderId) {
      return res.status(400).json({ error: "Order ID is required." });
    }

    const order = await Order.findById({ _id: orderId, customer_id });
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (!order.blueDart?.awbNumber) {
      return res
        .status(400)
        .json({ error: "No shipment associated with this order." });
    }

    // const trackResult = await trackBlueDartOrder(order.blueDart.awbNumber);
    const trackResult = await trackBlueDartOrder("40969262644");
    console.log("trackResult", trackResult);
    if (trackResult.success) {
      // order.blueDart.status = trackResult.data.status;
      // await order.save();
      return res.status(200).json({
        message: "Tracking details retrieved successfully.",
        data: trackResult,
      });
    } else {
      return res
        .status(500)
        .json({ error: trackResult.message || "Failed to track order." });
    }
  } catch (error) {
    console.error("Track Order Error:", error);
    return res
      .status(500)
      .json({ error: "Something went wrong while tracking the order." });
  }
};

exports.initiateRefund = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { method, refundTo } = req.body;

    if (!method || !["Account", "UPI"].includes(method)) {
      return res.status(400).json({
        error: "Invalid or missing refund method. Must be 'Account' or 'UPI'.",
      });
    }

    if (
      !refundTo ||
      typeof refundTo !== "string" ||
      refundTo.trim().length < 4
    ) {
      return res
        .status(400)
        .json({ error: "Invalid or missing 'refundTo' details." });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (order.isRefunded) {
      return res
        .status(400)
        .json({ error: "Refund already processed for this order." });
    }

    if (
      order.paymentInfo.method !== "ONLINE" ||
      order.paymentInfo.status !== "success"
    ) {
      return res.status(400).json({
        error:
          "Refund can only be initiated for successful online payment orders.",
      });
    }

    order.refundDetails = {
      date: new Date(),
      amount: order.payableAmount,
      refundStatus: "Pending",
      method,
      refundTo,
    };

    await order.save();

    return res.status(200).json({
      message: "Refund initialized successfully.",
      refundDetails: order.refundDetails,
    });
  } catch (error) {
    console.error("Refund initiation error:", error);
    return res
      .status(500)
      .json({ error: "Server error while initiating refund." });
  }
};

exports.completeRefund = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (
      !order.refundDetails ||
      order.refundDetails.refundStatus !== "Pending" ||
      !order.refundDetails.refundTo ||
      !order.refundDetails.method
    ) {
      return res.status(400).json({
        error: "Refund has not been initiated or is already completed.",
      });
    }

    if (order.isRefunded) {
      return res
        .status(400)
        .json({ error: "Order is already marked as refunded." });
    }

    order.isRefunded = true;
    order.refundDetails.refundStatus = "Refunded";
    order.refundDetails.date = new Date();

    await order.save();

    try {
      await sendSMS(
        `Your refund for Dilbahars order ${order._id} has been completed.`,
        order.shippingAddress.phone,
        "1007243095585602834"
      );
    } catch (smsErr) {
      console.error("Faild to send approval sms::", smsErr);
    }

    return res.status(200).json({
      message: "Refund completed successfully.",
      refundDetails: order.refundDetails,
    });
  } catch (error) {
    console.error("Refund completion error:", error);
    return res
      .status(500)
      .json({ error: "Server error while completing refund." });
  }
};

exports.getOrderResponse = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id)
      .populate({
        path: "items.productId",
        select: "sku subtitle",
      })
      .populate("customer_id", "name email phoneNo");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    let companyProfile = await CompanyProfile.findOne()
      .select("-blueDartToken -blueDartTokenCreatedAt -__v")
      .lean();

    // Append BlueDart config values from .env
    companyProfile = {
      ...companyProfile,
      bluedartOriginArea: process.env.BLUEDART_ORIGIN_AREA || null,
      bluedartCustomerCode: process.env.BLUEDART_CUSTOMER_CODE || null,
    };

    // Remove TokenNumber from blueDart
    const { TokenNumber, ...filteredBlueDart } = order.blueDart || {};

    const formattedOrder = {
      _id: order._id,
      customer: order.customer_id,
      companyProfile,
      vendorCode: process.env.BLUEDART_CUSTOMER_CODE || null,
      items: order.items.map((item) => ({
        sku: item.productId?.sku,
        title: item.productId?.subtitle,
        quantity: item.quantity,
        pricePerUnit: item.pricePerUnit,
        totalPrice: item.totalPrice,
      })),
      shippingAddress: order.shippingAddress,
      billingAddress: order.billingAddress,
      totalAmount: order.totalAmount,
      paymentInfo: order.paymentInfo,
      payableAmount: order.payableAmount,
      dimensions: order.dimensions,
      bookingDate: order.bookingDate,
      awbNumber: order.blueDart?.awbNumber || null,
      paymentMethod: order.paymentInfo?.method || null,
      blueDart: filteredBlueDart,
    };

    res.status(200).json({ success: true, data: formattedOrder });
  } catch (error) {
    console.error("Error fetching order:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateOrderAddress = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { shippingAddress, billingAddress } = req.body;

    if (!shippingAddress && !billingAddress) {
      return res
        .status(400)
        .json({ error: "Shipping or billing address is required" });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (shippingAddress) {
      order.shippingAddress = {
        ...order.shippingAddress,
        ...shippingAddress,
      };
    }

    if (billingAddress) {
      order.billingAddress = {
        ...order.billingAddress,
        ...billingAddress,
      };
    }

    await order.save();

    return res.status(200).json({
      message: "Order addresses updated successfully",
      order,
    });
  } catch (error) {
    console.error("Update Address Error:", error);
    return res.status(500).json({ error: "Failed to update order addresses" });
  }
};
