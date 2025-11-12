const express = require("express");
const router = express.Router();
const { createReview, deleteReview, getAllReviews, toggleReviewStatus } = require("../controllers/review.controller");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require('../middleware/multer');
const isAuthenticated = require("../middleware/isAuthenticated");
const { checkPermissions } = require("../middleware/checkPermissions");

router.post("/add/:productId",authMiddleware,upload.array('image'), createReview);
router.get("/all",isAuthenticated,checkPermissions("reviews"), getAllReviews)
router.put('/toggle/:id', isAuthenticated, checkPermissions("reviews"), toggleReviewStatus);
router.delete('/delete/:id',isAuthenticated, checkPermissions("reviews"), deleteReview) 
module.exports = router;
