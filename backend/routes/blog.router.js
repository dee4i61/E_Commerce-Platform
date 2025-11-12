const express = require('express');
const {createBlog, getAllBlogs, toggleLike, getBlogByCustomUrl, updateBlogById,  deleteBlog, addBlogMultipleImages} = require('../controllers/blog.controller');
const upload = require('../middleware/multer');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');

router.get('/all', getAllBlogs)
router.get('/:customUrl', getBlogByCustomUrl)
router.post("/create", upload.single('image'), createBlog); 
router.put("/add-images", upload.array("images"), addBlogMultipleImages);


router.put(
  "/update/:id",upload.fields([
    { name: "image", maxCount: 1 },
    // { name: "images", maxCount: 10 },
  ]),
  updateBlogById
);

router.patch('/like/:id',authMiddleware, toggleLike); 

router.delete("/delete/:id", deleteBlog);


module.exports = router;