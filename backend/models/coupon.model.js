const mongoose = require('mongoose');


const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    unique: true,
    required: [true, 'Coupon code is required'],
    trim: true,
  },
  category: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
    }
  ],
  discountType: {
    type: String,
    enum: {
      values: ['flat', 'percentage', 'product'],
      message: 'Discount type must be flat, percentage, or product',
    },
    required: [true, 'Discount type is required'],
  },
  discountValue: {
    type: Number,
    default: null,
  },
  giftProduct: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SubProduct',
    default: null,
  },
  min_Purchase_Amount: {
    type: Number,
    default: 0,
  },
  expiry: {
    type: Date,
    required: [true, 'Expiry date is required'],
  },
  maxCouponUse: {
    type: Number,
    default: 1,
    min: [1, 'maxCouponUse must be at least 1'],
  },
  useCount: {
    type: Number,
    default: 0,
    min: [0, 'useCount cannot be negative'],
  },
  // ✅ NEW: Private/public flag
    isPrivate: {
      type: Boolean,
      default: false, // false = public, true = private
    },
    // ✅ NEW: Track per-user usage
    userUsage: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        usedAt: { type: Date, default: Date.now },
      },
    ],

    // ✅ NEW: Allow per-user limit (default = 1 use per user)
    maxUsePerUser: {
      type: Number,
      default: 1,
      min: [1, "maxUsePerUser must be at least 1"],
    },
    
  isExpiry: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});


couponSchema.pre('validate', function (next) {
  const { discountType, discountValue, giftProduct } = this;

  // Discount validation
  if (discountType === 'product') {
    if (!giftProduct) {
      return next(new Error("giftProduct is required when discountType is 'product'."));
    }
    if (discountValue !== null && discountValue !== undefined) {
      return next(new Error("discountValue must be null when discountType is 'product'."));
    }
  } else {
    if (!discountValue && discountValue !== 0) {
      return next(new Error(`discountValue is required for discountType '${discountType}'.`));
    }
    if (giftProduct) {
      return next(new Error("giftProduct must not be set unless discountType is 'product'."));
    }
  }

  next();
});


couponSchema.pre('save', function (next) {
  const now = new Date();
  const isTimeExpired = this.expiry < now;
  const isUsageExpired = this.useCount >= this.maxCouponUse;

  this.isExpiry = isTimeExpired || isUsageExpired;
  next();
});

const Coupon = mongoose.model('Coupon', couponSchema);
module.exports = Coupon;
