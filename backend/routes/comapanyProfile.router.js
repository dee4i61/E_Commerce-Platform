const express = require("express");
const router = express.Router();
const { addCompanyProfile, getCompanyProfile, updateCompanyProfile } = require("../controllers/companyProfile.controller");
const isAuthenticated = require("../middleware/isAuthenticated");

router.post("/add", isAuthenticated, addCompanyProfile);
router.get("/get", getCompanyProfile);
router.put("/update/:id", isAuthenticated, updateCompanyProfile);

module.exports = router;
