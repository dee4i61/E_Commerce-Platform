const mongoose = require('mongoose');

const MainProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  ingridiant: {
    type: String,
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  sku: {
    type: String,
    required: true,
    unique: true
  },
  subproduct: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubProduct'
    }
  ],
  minPrice: {
    type: Number,
    required: true,
    min: [0, 'Min Price must be a positive number']
  },
  maxPrice: {
    type: Number,
    required: true,
    min: [0, 'Max Price must be a positive number']
  },
  bestSaling: {
    type: Boolean,
    default: false
  },
  reviews: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review'
    }
  ],
  avgRating: {
    type: Number,
    default: 0,
    min: [0, 'Rating must be at least 0'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  faq: [
    {
      question: { type: String, required: true },
      answer: { type: String, required: true }
    }
  ],
  relatedProducts: [
    {
      mainProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MainProduct',
        required: true
      },
      subProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubProduct',
        required: true
      }
    }
  ],
  customerType: {
    type: [String],
    enum: ['b2b', 'b2c'],
    default: ['b2b', 'b2c']
  },
  isActive: {
    type: Boolean,
    default: true
  },

  
  metaTitle: {
    type: String,
    trim: true
  },
  metaDescription: {
    type: String,
    trim: true
  },
  customUrl: {
    type: String,
    trim: true,
    unique: true
  }

}, { timestamps: true });

const MainProductModel = mongoose.model('MainProduct', MainProductSchema);
module.exports = MainProductModel;
