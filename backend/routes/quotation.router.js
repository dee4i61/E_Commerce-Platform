const express = require('express');
const router = express.Router();
const { addQuotation, getQuotationDetails, getAllQuotations, updateStatusByCutomer, updateQuotationStatusByStaff, getB2bUserQuotations } = require('../controllers/quotation.controller');
const isAuthenticated = require('../middleware/isAuthenticated')
const B2bauthMiddleware = require('../middleware/b2bauthMiddleware');
const upload = require('../middleware/multer');
const { checkPermissions } = require('../middleware/checkPermissions');


router.post('/create', isAuthenticated, checkPermissions("b2b_rfq"), upload.single('document'), addQuotation)
router.get('/my-quotations', B2bauthMiddleware, getB2bUserQuotations);
router.get('/get/:id', getQuotationDetails)
router.get('/all', getAllQuotations)
router.patch('/status/:quotationId', B2bauthMiddleware, updateStatusByCutomer);
router.patch('/update-status/:quotation_id', isAuthenticated, checkPermissions("b2b_rfq"), updateQuotationStatusByStaff)



module.exports = router;
