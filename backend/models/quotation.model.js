const mongoose = require('mongoose');

const QuotationSchema = new mongoose.Schema({
  rfqId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RFQ',
    required: true
  },

  products: [
    {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubProduct',
        required: true
      },
      quantity: {
        type: Number,
        default: 10,
      },
      ppu: {
        type: Number,
        required: true,
      },
      discount: {
        type: Number,
        default: 0,
      },
      totalAmount:{
        type: Number,
        default: 0,
      }
    }
  ],

  document: {
    type: String, 
    default: ''
  },

  expected_shipping_date: {
    type: Date,
    required: true
  },

  status: {
    type: String,
    enum: ['pending', 'sentQuotation', 'accepted', 'cancelled', 'shipped', 'delivered'],
    default: 'pending'
  },

  sendquotationby: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
    required: true
  }
},
{
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});



const QuotationModel = mongoose.model('Quotation', QuotationSchema);
module.exports = QuotationModel;
