const mongoose = require('mongoose');

const B2cSchema = new mongoose.Schema({
  fullname: {
    firstname: { type: String, required: true },
    lastname: { type: String, }
  },
  profile: {
    url: { type: String, },
    public_id: { type: String },
    initials: { type: String }
  },

  address: [{
    addressinfo: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true },
      pincode: {
        type: String,
        required: true,
        match: [/^\d{5,6}$/, 'Invalid pincode']
      }
    },
    addresstype: {
      type: String,
      enum: ['home', 'work', 'other'],
      required: true
    },
    customType: {
      type: String,
      trim: true,
      validate: {
        validator: function (value) {
          if (this.addresstype === 'other') {
            return typeof value === 'string' && value.trim().length > 0;
          }
          return true;
        },
        message: "Custom type is required when address type is 'other'"
      }
    }
  }],
  email: {
    type: String,
    // required: true,
    // unique: true,
    lowercase: true,
    match: [/\S+@\S+\.\S+/, 'Invalid email format']
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  phoneNo: {
    type: String,
    required: true,
    unique: true,
    match: [/^\d{10}$/, 'Phone number must be 10 digits']
  },
  phoneNoVerified: {
    type: Boolean,
    default: false
  },
  secureOtp:{
    type: String,
  },
  password: {
    type: String,
    // required: true,
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const B2cModel = mongoose.model('B2c', B2cSchema);
module.exports = B2cModel;
