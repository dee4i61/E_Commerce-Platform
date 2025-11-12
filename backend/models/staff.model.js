const mongoose = require('mongoose');

const StaffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },

  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/\S+@\S+\.\S+/, 'Invalid email format']
  },

  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    match: [/^\d{10}$/, 'Phone number must be 10 digits']
  },

  profile: {
    url: { type: String, required: true },
    public_id: { type: String, required: true }
  },

  password: {
    type: String,
    required: [true, 'Password is required']
  },

  address: {
    type: String,
    required: [true, 'Address is required']
  },

  role: {
    type: String,
    enum: ['superadmin', 'admin', 'employee'],
    required: true
  },

  permission: {
    type: [String],
    enum: [
      "product",
      "b2c_order",
      "coupons",
      "queries",
      "blogs",
      "reviews",
      "testimonial",
      "b2b_rfq",
      "generate_invoices",
    ],
    default: []
  },

  isVerified: {
    type: Boolean,
    default: true,
  },
  isactive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

StaffSchema.pre('validate', function (next) {
  // If admin or superadmin: clear permissions
  if (this.role === 'admin' || this.role === 'superadmin') {
    this.permission = [];
  }

  // If employee and not verified: remove permissions
  else if (this.role === 'employee' && this.isVerified === false) {
    this.permission = [];
  }

  // If employee is verified but has no permissions: throw validation error
  else if (this.role === 'employee' && this.isVerified === true) {
    if (!this.permission || this.permission.length === 0) {
      return next(new Error('Verified employees must have at least one permission.'));
    }
  }

  next();
});

StaffSchema.pre('save', function (next) {
  if (this.role === 'superadmin') {
    this.isactive = true;
    this.isVerified = true;
  }
  next();
});



const StaffModel = mongoose.model('Staff', StaffSchema);
module.exports = StaffModel;
