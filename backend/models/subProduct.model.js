const mongoose = require('mongoose');

const subProductSchema = new mongoose.Schema({
  subtitle: {
    type: String,
    required: true,
    trim: true
  },
  image: [
    {
      url: { type: String, },
      public_id: { type: String, }
    }
  ],
  sku: {
    type: String,
    required: true,
    unique: true 
  },
  mrp: {
    type: Number,
    required: true,
    min: [0, 'MRP must be a positive number']
  },  
  saleingPrice: {
    type: Number,
    required: true,
    min: [0, 'Selling price must be a positive number']
  },
  discount: {
    type: Number,
    default: 0,
    min: [0, 'Discount cannot be negative']
  },
  highlights: {
    type: Boolean,
    default: false
  },
  orderCount: {
    type: Number,
    default: 0
  },
  keywords: {
    type: [String],
    default: []
  },
   customerType: {
    type: [String],
    enum: ['b2b', 'b2c'],
    default: ['b2b', 'b2c']
  },
  
 tax: {
    type: Number,
    default: 0,
    min: [0, 'Tax cannot be negative']
  },
  isActive:{
    type: Boolean,
    default: true
  },
  // 🔹 New field linking SubProduct → MainProduct
  mainProduct: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "MainProduct",
    required: true
  }
}, { timestamps: true });

const SubProductModel = mongoose.model('SubProduct', subProductSchema);
module.exports = SubProductModel;