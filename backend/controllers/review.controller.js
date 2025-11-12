const ReviewModel = require("../models/review.model");
const OrderModel = require('../models/order.model');
const Product = require('../models/mainProduct.model');
const { uploadOnCloudinary } = require('../utils/cloudinary');
const fs = require('fs');

exports.createReview = async (req, res) => {
  try {
    // console.log('req.body', req.body)
    const { review_message, rating } = req.body;
    const productId = req.params.productId;

    if (!rating || !review_message) {
      return res.status(400).json({ message: "Rating and review message are required." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    const order = await OrderModel.findOne({
      customer_id: req.user._id,
      'items.productId': { $in: product.subproduct },
      orderStatus: { 
        $in: [
        "Delivered",
        "Return Requested",
        "Exchange Requested",
        "Returned",
        "Exchange",
        "reject"
        ]
      }
    });

    const verified = !!order;

    if (!verified || !order) {
      return res.status(403).json({
        message: "Only customers who ordered and received this product can leave a review."
      });
    }

    const files = req.files || [];
    const imageUploadResults = await Promise.all(
      files.map(file => uploadOnCloudinary(file.path, 'review'))
    );

    const imageData = imageUploadResults
      .filter(result => result)
      .map(({ secure_url, public_id }) => ({
        url: secure_url,
        public_id
      }));

    for (let file of files) {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }

    const review = await ReviewModel.create({
      rating,
      review_message,
      image: imageData,
      name: `${req.user.fullname.firstname} ${req.user.fullname.lastname}`,
      email: req.user.email,
      customer_id: req.user._id,
      customer: true,
      verifiedPurchase: verified,
      isActive: true
    });

    product.reviews.push(review._id);
    await product.save();
    await updateProductRating(productId);

    res.status(201).json({
      message: "Review created successfully.",
      review
    });

  } catch (error) {
    console.error("Review create error:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

exports.getAllReviews = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!['admin', 'superadmin', 'employee'].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can get all." });
    }

    const reviews = await ReviewModel.find();

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Something went wrong while fetching reviews.',
    });
  }
};

exports.toggleReviewStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await ReviewModel.findById(id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found.' });
    }

    review.isActive = !review.isActive;
    await review.save();
    const product = await Product.findOne({ reviews: id });
    if (product) await updateProductRating(product._id);


    res.status(200).json({
      message: `Review is now ${review.isActive ? 'active' : 'inactive'}.`,
      review,
    });
  } catch (error) {
    console.error('Toggle review status error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const review = await ReviewModel.findById(id);
    if (!review) {
      return res.status(404).json({ error: 'Review not found.' });
    }

    const product = await Product.findOne({ reviews: id });
    if (product) {
      product.reviews = product.reviews.filter(rid => rid.toString() !== id);
      await product.save();
    }

    await ReviewModel.findByIdAndDelete(id);
    await updateProductRating(product._id);

    res.status(200).json({ message: 'Review deleted and removed from product.' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Server error while deleting review.' });
  }
};

async function updateProductRating(productId) {
  const product = await Product.findById(productId).populate({
    path: "reviews",
    match: { isActive: true },
    select: "rating"
  });

  if (!product) return;

  const ratings = product.reviews.map(r => r.rating);
  const avgRating = ratings.length > 0
    ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
    : 0;

  product.avgRating = avgRating;
  product.reviewCount = ratings.length;
  await product.save();
}

