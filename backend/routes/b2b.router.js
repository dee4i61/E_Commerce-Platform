const express = require('express');
const router = express.Router();
const {registerB2buser, loginB2bUser, logoutB2bUser, getB2bProfile, updateB2bProfile, forgotPassword, changepassword, resetPassword} = require('../controllers/b2b.controller');
const upload = require('../middleware/multer');
const B2bauthMiddleware = require('../middleware/b2bauthMiddleware');

router.post('/register', upload.single('b2bprofile'), registerB2buser);
router.post('/login', loginB2bUser);
router.get('/logout', B2bauthMiddleware, logoutB2bUser);
router.get('/profile', B2bauthMiddleware, getB2bProfile);
router.put('/update-profile', B2bauthMiddleware,upload.single('b2bprofile'), updateB2bProfile);
router.post('/forgot-password', forgotPassword);
router.post('/password', changepassword)
router.put('/reset-password', B2bauthMiddleware, resetPassword)


module.exports = router;