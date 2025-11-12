const express = require('express');
const { addCategory, getCategories, getCategoryById, updateCategory, deleteCategory, getActiveCategories} = require('../controllers/category.controller'); 
const upload = require('../middleware/multer');
const isAuthenticated = require('../middleware/isAuthenticated');


const router = express.Router();

router.post('/add',isAuthenticated, upload.single('image'), addCategory);
router.get('/',isAuthenticated, getCategories);
router.get('/active-all', getActiveCategories)
router.get('/:id', getCategoryById)
router.put('/update-category/:id',isAuthenticated, upload.single('image'), updateCategory);
router.delete('/delete-category/:id',isAuthenticated, deleteCategory);


module.exports = router;
