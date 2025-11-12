const mongoose = require('mongoose');

const ReturnProductSchema = new mongoose.Schema({
  product_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MainProduct',
    required: true
  },
  order_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'B2c',
    default: null
  },
  reason: {
    type: String,
    required: true,
    enum: [
      'Expired item',
      'Wrong item delivered',
      'No longer needed',
      'Item arrived late',
      'Other'
    ]
  },
  message: {
    type: String,
    default: '',
    trim: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'Picked Up', 'Refunded'],
    default: 'Pending'
  },
  verifiedPurchase: {
    type: Boolean,
    default: false
  },
  processedAt: {
    type: Date
  }
}, { timestamps: true });

const ReturnProductModel = mongoose.model('ReturnProduct', ReturnProductSchema);
module.exports = ReturnProductModel;
