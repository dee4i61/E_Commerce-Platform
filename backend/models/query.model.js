const mongoose = require('mongoose');

const QuerySchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true
  },

  email: {
    type: String,
    lowercase: true,
  },

  phone_no: {
    type: String,
    match: [/^\d{10}$/, 'Phone number must be 10 digits']
  },

  message: {
    type: String,
    required: [true, 'Message is required']
  },

  customer_type: {
    type: String,
    enum: ['b2b', 'b2c'],
    required: true
  },

  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'customer_type',
    required: true
  },

  query_type: {
    type: String,
    enum: ['Order', 'Product', 'Other'],
    required: true
  },

  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    default: null
  },

  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubProduct',
    default: null
  },

   rfq: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RFQ',
    default: null
  },

  other_query_type: {
    type: String,
    required: function () {
      return this.query_type.includes('Other');
    },
    trim: true
  },


  images: [{
    url: { type: String },
    public_id: { type: String }
  }],

  isresolve: {
    type: Boolean,
    default: false      
  },

  res_message: {
    type: String,
    required: function() { return this.isresolve; } ,
  },

  res_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
    required: function() { return this.isresolve; } 
  },

  resAt: {
    type: Date,
    required: function() { return this.isresolve; } 
  }
}, {
  timestamps: true
});

const QueryModel = mongoose.model('Query', QuerySchema);
module.exports = QueryModel;
