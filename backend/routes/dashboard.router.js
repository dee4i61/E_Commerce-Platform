const express = require("express");
const router = express.Router();
const {
    // getNewCustomersStatus, getCustomerDestribution,
    getDashboardData } = require("../controllers/dashboard.controller ");
const isAuthenticated = require("../middleware/isAuthenticated");
const isSuperAdmin = require("../middleware/sAdminauthMiddleware");


// router.get("/new-customers", getNewCustomersStatus);
// router.get("/customer-distribution", getCustomerDestribution);


router.get("/", isAuthenticated, isSuperAdmin, getDashboardData)

module.exports = router;
