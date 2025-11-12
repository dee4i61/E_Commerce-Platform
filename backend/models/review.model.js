const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
 
  image: [
    {
      url: { type: String, },
      public_id: { type: String, }
    }
  ],
  rating: {
    type: Number,
    required: true,
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  review_message: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    lowercase: true,
    match: [/\S+@\S+\.\S+/, 'Invalid email format'],
    // validate: {
    //   validator: async function (value) {
    //     const Review = mongoose.model('Review');
    //     const count = await Review.countDocuments({ email: value });
    //     return count < 5;
    //   },
    //   message: 'Email has reached the maximum of 5 reviews.'
    // }
  },
   customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'B2c',
      default: null
    },
    customer: {
      type: Boolean,
      default: false
    },
    verifiedPurchase: {
       type: Boolean,
        default: false 
      },
      isActive:{
        type: Boolean,
        default: false
      }
}, { timestamps: true });

const ReviewModel = mongoose.model('Review', ReviewSchema);
module.exports = ReviewModel;
