const mongoose = require('mongoose');

const RFQSchema = new mongoose.Schema({
  req_id: {
    type: String,
    required: true,
    unique: true
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'B2b',
    required: true
  },
  quotation:{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quotation',
  },
  product: [
    {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubProduct',
        required: true
      },
      quantity: {
        type: Number,
        default: 10,
        min: [1, 'Quantity must be at least 1']
      }
    }
  ],
  status: {
    type: String,
    enum: ['pending', 'submit'],
    default: 'pending'
  },
   quotationSent: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

const RFQModel = mongoose.model('RFQ', RFQSchema);
module.exports = RFQModel;
