const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
  product: [
    {
      product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubProduct',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
      },
      ppu: {
        type: Number,
        required: true,
      },
      totalPrice: {
        type: Number,
        required: true,
      },
      discount: {
        type: Number,
        default: 0,
      }
    }
  ],

  amount: {
    totalItemAmount: {
      type: Number,
      required: true
    },
    shippingCost: {
      type: Number,
      required: true
    },
    tax: {
      type: Number,
      required: true
    },
    discount: {
      type: Number,
      default: 0
    },
    payableAmount: {
      type: Number,
      required: true
    }
  },

  customer_name: {
    type: String,
    required: true
  },
  customer_billing_address: {
    type: String,
    required: true
  },
  customer_gst: {
    type: String,
    default: ''
  },
  customer_email: {
    type: String,
    required: true,
    match: [/\S+@\S+\.\S+/, 'Invalid email format']
  },
  customer_phone: {
    type: String,
    required: true,
    match: [/^\d{10}$/, 'Phone must be 10 digits']
  },

  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'unpaid'],
    default: 'pending'
  },

  paymentinfo: {
    mode: {
      type: String,
      enum: ['cash', 'upi', 'netbanking', 'card'],
      required: true
    },
    paymentdate: {
      type: Date,
      required: true
    },
    payment_id: {
      type: String,
      default: ''
    }
  }
}, {
  timestamps: true
});

const InvoiceModel = mongoose.model('Invoice', InvoiceSchema);
module.exports = InvoiceModel;
