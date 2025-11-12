const express = require('express');
const router = express.Router();
const upload = require('../middleware/multer');
const { registerSuperadmin, loginStaff, registerEmployee,
      //  getPendingUsers, verifyOrRejectUser, assignPermission, 
       logoutstaff, getProfile, updateMyProfileByEmployee, getAllStaff, updateStaffByadmin, forgotStaffPassword, changePassword,  getAllUsersWithDetails, resetPassword } = require('../controllers/staff.controller');
const isSuperAdmin = require('../middleware/sAdminauthMiddleware');
const isAuthenticated  = require('../middleware/isAuthenticated')



router.post('/register_superadmin', upload.single('profile'), registerSuperadmin);
router.post('/login', loginStaff)
router.post('/register',isSuperAdmin, upload.single('profile'), registerEmployee);
// router.get('/pending' , isSuperAdmin , getPendingUsers)
// router.put('/verify-user', isSuperAdmin, verifyOrRejectUser);
// router.put('/permission', isSuperAdmin, assignPermission)
router.get('/logout', isAuthenticated  ,logoutstaff )
router.get('/profile', isAuthenticated ,getProfile)
router.put('/profile/update/:id', isAuthenticated, upload.single('profile'),updateStaffByadmin);
router.get('/all-staff', isAuthenticated, isSuperAdmin, getAllStaff);
router.put('/employee/update', isAuthenticated,upload.single('profile'),updateMyProfileByEmployee);
router.post('/forgot-password', forgotStaffPassword);
router.post('/password', changePassword)
router.get('/all-users-with-data', getAllUsersWithDetails);
router.put('/reset-password', isAuthenticated, resetPassword)


module.exports = router;