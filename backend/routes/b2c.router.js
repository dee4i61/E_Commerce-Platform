const express = require("express");
const router = express.Router();
const {registerB2c, loginB2cUser, logoutB2cUser, getProfile, updateB2cProfile, forgotPassword, changePassword, resetPassword, addAddressToUser,deleteAddressFromUser, updateAddressOfUserById } = require("../controllers/b2c.controller");
const upload = require("../middleware/multer"); 
const authMiddleware = require("../middleware/authMiddleware");

router.post("/login", loginB2cUser);
router.post("/register", upload.single("profile"), registerB2c);
router.post('/address/add', authMiddleware, addAddressToUser);
router.get("/logout",authMiddleware, logoutB2cUser);
router.get("/profile", authMiddleware, getProfile);
router.put("/update", authMiddleware, upload.single("profile"), updateB2cProfile);
router.put("/address/update/:id", authMiddleware, updateAddressOfUserById);
router.post("/forgot-password", forgotPassword);
router.post("/password", changePassword);
router.put("/reset-password", authMiddleware, resetPassword)
router.delete('/delete/:addressId',authMiddleware, deleteAddressFromUser);


module.exports = router;
