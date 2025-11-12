const mongoose = require('mongoose');

const B2bSchema = new mongoose.Schema({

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
      required: true,
      enum: ['home', 'work', 'other']
    }
  }],
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/\S+@\S+\.\S+/, 'Invalid email format']
  },
  phoneNo: {
    type: String,
    required: true,
    unique: true,
    match: [/^\d{10}$/, 'Phone number must be 10 digits']
  },
  gstnumber: {
    type: String,
    match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST number format']
  },
  companyname: {
    type: String,
  },
  password: {
    type: String,
    required: true,
  },
  interestProduct: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SubProduct'
    }
  ],
   isActive: {
    type: Boolean,
    default: true
  }

}, { timestamps: true });


const B2bModel = mongoose.model('B2b', B2bSchema);
module.exports = B2bModel;
