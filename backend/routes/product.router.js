const express = require('express');
const { addMainProduct, addSubProductToMain, updateMainProduct, getAllActiveProducts, getProductByCustomUrl, updateSubProduct, deleteProduct, getBestSellingProducts, getAllProducts, getAllProductsByAdmin, getProductSuggestions, boughtTogether, deleteSubProductImage, getNewArrivalProducts, getActiveProductsByCustomerType, importMainProducts, importSubProductsFromExcel } = require('../controllers/product.controller');
const upload = require('../middleware/multer');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const isAuthenticated = require('../middleware/isAuthenticated');
const { checkPermissions, checkAnyPermission } = require('../middleware/checkPermissions');

// add product
// step 1
router.post('/main-product', isAuthenticated, checkPermissions("product"), addMainProduct);
// step 2
router.post('/sub-product-tomain/:mainProductId', upload.array("images"), isAuthenticated, checkPermissions("product"), addSubProductToMain);

router.post('/bulk-upload',isAuthenticated, upload.single('file'), importMainProducts);

router.post('/bulk-sub-upload',isAuthenticated, upload.single('subfile'),importSubProductsFromExcel)

// update product
router.put('/main-product/:mainProductId', isAuthenticated, checkPermissions("product"), updateMainProduct)
router.put('/sub-product/:mainProductId/:subProductId', upload.array("images"), isAuthenticated, checkPermissions("product"), updateSubProduct)


// get products
router.get('/customer-type/:type', getActiveProductsByCustomerType);
router.get('/new-arrivals', getNewArrivalProducts);
router.get('/similar/:productId', boughtTogether)
router.get('/suggestions', getProductSuggestions);
router.get('/adminproducts', isAuthenticated, checkAnyPermission('products'), getAllProductsByAdmin);
router.get('/',  getAllActiveProducts); 
router.get('/all', getAllProducts); 
router.get('/bestselling', getBestSellingProducts); 
router.get('/:customUrl', getProductByCustomUrl);


// soft delete product

router.delete('/subproduct/image/:id', isAuthenticated, checkPermissions("product"), deleteSubProductImage);
router.delete('/main-product/:id', isAuthenticated, checkPermissions("product"), deleteProduct)

module.exports = router;
