const mongoose = require('mongoose');

const CartSchema = new mongoose.Schema({
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'B2c',
    required: true
  },
  product: [
    {
      product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'SubProduct',
        required: true
      },
      product_quantity: {
        type: Number,
        required: true,
        min: [1, 'Quantity must be at least 1']
      }
    }
  ]
}, { timestamps: true });

const CartModel = mongoose.model('Cart', CartSchema);
module.exports = CartModel;