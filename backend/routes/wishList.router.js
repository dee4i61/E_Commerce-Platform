const express = require('express');
const router = express.Router();
const { likeProduct, getMyWishlist, unlikeProduct, deleteCollection  } = require('../controllers/wishList.controller');
const authMiddleware = require('../middleware/authMiddleware'); 

router.post('/like', authMiddleware, likeProduct);
router.post('/unlike', authMiddleware, unlikeProduct);
router.get('/my-wishlist', authMiddleware, getMyWishlist);
router.delete('/collection', authMiddleware, deleteCollection )

module.exports = router;
