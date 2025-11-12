const express = require('express');
const router = express.Router();
const { generateLink, sendNotificationEmail, getPaymentPage, updatePaymentStatus } = require('../controllers/notification.controller');

const isAuthenticated = require('../middleware/isAuthenticated')

router.post('/generate-link', isAuthenticated, generateLink);
router.post('/send-email', sendNotificationEmail);
router.get('/payment/:notificationId', getPaymentPage);


module.exports = router;
