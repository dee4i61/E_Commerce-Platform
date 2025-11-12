const express = require('express');
const router = express.Router();
const { createInvoice, getAllInvoices, getInvoiceById } = require('../controllers/invoice.controller');
const isAuthenticated = require('../middleware/isAuthenticated');
const { checkPermissions } = require('../middleware/checkPermissions');

router.post('/create', isAuthenticated, checkPermissions("generate_invoices"), createInvoice);
router.get("/all", isAuthenticated, checkPermissions("generate_invoices"), getAllInvoices);
router.get('/:id', isAuthenticated, checkPermissions("generate_invoices"), getInvoiceById)

module.exports = router;
