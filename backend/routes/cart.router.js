const express = require('express');
const router = express.Router();
const { addToCart, getCart, removeFromCart, updateProductQuantity, clearCart } = require('../controllers/cart.contoller');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/add-to-cart', authMiddleware, addToCart);
router.get('/get-cart', authMiddleware, getCart);
router.delete('/remove/:productId',authMiddleware, removeFromCart);
router.delete('/clear', authMiddleware, clearCart);
router.post('/update-quantity',authMiddleware, updateProductQuantity);

module.exports = router;

