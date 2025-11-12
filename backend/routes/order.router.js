const express = require('express');
const router = express.Router();
// const { addOrder, getAllOrders, getOrderById, getOrdersByUserId, updateOrderStatus, trackOrder, updatePaymentStatus, cancelOrderByCustomer , createRazorpayOrder, getMyOrders} = require('../controllers/order.controller');
const isAuthenticated = require('../middleware/isAuthenticated')
const authMiddleware = require('../middleware/authMiddleware');
const { createOrder, cancelOrderByCustomer, getMyOrders, getMyOrderById, sendReturnRequest, getAllOrdersAdmin, getOrderByIdAdmin, updateOrderStatusByAdmin, handleReturnRequestByAdmin, initiateRefund, completeRefund,updateOrderAddress,
       getOrderResponse,
       trackOrder
      
 } = require('../controllers/orderNew.controller');
const { createRazorpayOrder } = require('../controllers/order.controller');
const { checkPermissions } = require('../middleware/checkPermissions');

// router.post('/create',authMiddleware, addOrder);
router.post('/razorpay', authMiddleware, createRazorpayOrder)
// router.get('/all-order',isAuthenticated, getAllOrders)
// router.get("/my-orders", authMiddleware, getMyOrders);
// router.get('/:id', getOrderById)
// router.get('/customer/:customer_id',authMiddleware, getOrdersByUserId)
// router.patch('/status/:order_id', isAuthenticated, updateOrderStatus)
// router.get('/track/:order_id', authMiddleware, trackOrder)
// router.patch('/payment/:order_id', isAuthenticated, updatePaymentStatus)
// router.put('/cancel/customer/:order_id', authMiddleware, cancelOrderByCustomer);



router.post("/create", authMiddleware, createOrder);
router.patch("/cancel/:orderId", authMiddleware, cancelOrderByCustomer);
router.get("/my-orders", authMiddleware, getMyOrders);
router.get("/my-orders/:orderId", authMiddleware, getMyOrderById);
router.patch("/return/:orderId", authMiddleware, sendReturnRequest);
router.put("/:orderId/address", updateOrderAddress);
router.get('/track/:orderId', authMiddleware, trackOrder);

// router.patch("/exchange/:orderId", authMiddleware, sendExchangeRequest);

router.get("/admin", isAuthenticated, checkPermissions("b2c_order"), getAllOrdersAdmin);
router.get("/admin/:orderId", isAuthenticated, checkPermissions("b2c_order"), getOrderByIdAdmin);
router.patch("/admin/update-status/:orderId", isAuthenticated, checkPermissions("b2c_order"), updateOrderStatusByAdmin);
router.get('/admin/track/:orderId', isAuthenticated, trackOrder)
router.patch("/admin/return/:orderId", isAuthenticated, checkPermissions("b2c_order"), handleReturnRequestByAdmin);
// router.patch("/admin/exchange/:orderId/:itemId", isAuthenticated, checkPermissions("b2c_order"), handleExchangeRequestByAdmin);
router.post("/admin/:orderId/refund/initiate", isAuthenticated, checkPermissions("b2c_order"), initiateRefund);
router.patch("/admin/:orderId/refund/complete", isAuthenticated, checkPermissions("b2c_order"), completeRefund);

router.get("/:id", getOrderResponse);


module.exports = router;
