const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  message: {
    type: String,
    required: [true, 'Message is required']
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'B2b', 
    required: false
  },

  staff_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff', 
    required: false
  },

  notifie_to: {
    type: String,
    enum: ['staff', 'customer_b2b'],
    required: true
  },

  read: {
    type: Boolean,
    default: false
  },
  
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  }
}, {
  timestamps: true
});

const NotificationModel = mongoose.model('Notification', NotificationSchema);
module.exports = NotificationModel;
