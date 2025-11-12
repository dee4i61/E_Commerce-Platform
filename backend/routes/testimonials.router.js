const express = require('express')
const { createTestimonial, getTestimonial, getTestimonialByid, deleteTestimonialByid, updateTestimonialByid } = require("../controllers/testimonials.controller");
const isAuthenticated = require('../middleware/isAuthenticated');
const { checkPermissions } = require('../middleware/checkPermissions');
const router = express.Router();

router.post("/create", isAuthenticated, checkPermissions("testimonial"), createTestimonial)
router.get("/all", getTestimonial)
router.get("/:id", getTestimonialByid)
router.delete("/delete/:id", isAuthenticated, checkPermissions("testimonial"), deleteTestimonialByid)
router.put("/update/:id", isAuthenticated, checkPermissions("testimonial"), updateTestimonialByid)

module.exports = router