const express = require('express');
// const { addCoupon, getCoupons, getCouponById, updateCoupon, softDeleteCoupon , getallCoupons,applyCoupon} = require('../controllers/coupon.controller');
const { addCoupon, updateCoupon, getAllCoupons, getCouponById, evaluateCoupons, previewSingleCoupon } = require('../controllers/couponNew.controller');
const router = express.Router();

const isAuthenticated = require('../middleware/isAuthenticated');
const authMiddleware = require('../middleware/authMiddleware');
const { checkPermissions } = require('../middleware/checkPermissions');

// router.post('/add', isAuthenticated, addCoupon);
// router.get('/all', getCoupons);
// router.post('/apply-coupon', on);
// router.get('/',isAuthenticated, getallCoupons)
// router.get('/:id', getCouponById);
// router.put('/update/:id',isAuthenticated, updateCoupon)
// router.delete('/delete/:id',isAuthenticated, softDeleteCoupon)


router.post("/add", isAuthenticated, checkPermissions("coupons"), addCoupon)
router.put("/update/:id", isAuthenticated, checkPermissions("coupons"), updateCoupon)
router.get("/all", isAuthenticated, checkPermissions("coupons"), getAllCoupons)
router.get("/:id", isAuthenticated, checkPermissions("coupons"), getCouponById)
router.post('/evaluate', evaluateCoupons);
router.post('/preview', authMiddleware, previewSingleCoupon);

module.exports = router;