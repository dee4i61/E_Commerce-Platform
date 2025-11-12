const BlogModel = require('../models/blog.model');
const { uploadOnCloudinary } = require('../utils/cloudinary');
const fs = require('fs');

exports.createBlog = async (req, res) => {
  try {
    const {
      title,
      description,
      tags,
      metaTitle,
      metaDescription,
      customUrl
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title and description are required" });
    }

    let image = {};

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "blog");
      if (uploaded) {
        image = {
          url: uploaded.secure_url,
          public_id: uploaded.public_id,
        };
      }
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    const blog = await BlogModel.create({
      title,
      description,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      image,
      likesBy: [],
      metaTitle,
      metaDescription,
      customUrl
    });

    return res.status(200).json({
      message: "Blog created successfully",
      blog
    });

  } catch (error) {
    console.error("Error creating blog:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAllBlogs = async (req, res) => {
  try {
    const blogs = await BlogModel.find();

    if (blogs.length === 0) {
      return res.status(404).json({ message: "NO Blogs Found" });
    }

    return res.status(200).json({ blogs });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
}

exports.getBlogByCustomUrl = async (req, res) => {
  try {
    const { customUrl } = req.params;

    const blog = await BlogModel.findOne({ customUrl });

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    return res.status(200).json({
      message: "Blog fetched successfully.",
      blog
    });

  } catch (error) {
    console.error("Error fetching blog by customUrl:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};


exports.toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const blog = await BlogModel.findById(id);

    if (!blog) {
      return res.status(404).json({ message: "Blog not found" });
    }

    const alreadyLiked = blog.likesBy.includes(userId);

    if (alreadyLiked) {
      blog.likesBy = blog.likesBy.filter(id => id.toString() !== userId.toString());
    } else {
      blog.likesBy.push(userId);
    }

    await blog.save();

    return res.status(200).json({
      success: true,
      message: alreadyLiked ? "Blog unliked" : "Blog liked",
      liked: !alreadyLiked,
      totalLikes: blog.likesBy.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (typeof updateData.tags === "string") {
      updateData.tags = updateData.tags.split(",").map(tag => tag.trim());
    }
    updateData.updatedAt = new Date();

    if (req.files?.image?.[0]) {
      const file = req.files.image[0];

      const upload = await uploadOnCloudinary(file.path, "blog");
      updateData.image = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };

      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }


    if (req.files?.images?.length) {
      updateData.images = [];

      for (const file of req.files.images) {
        const upload = await uploadOnCloudinary(file.path, "blog");
        updateData.images.push({
          url: upload.secure_url,
          public_id: upload.public_id,
        });


        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    const updatedBlog = await BlogModel.findByIdAndUpdate(id, updateData, {
      new: true,
    });

    if (!updatedBlog) {
      return res.status(404).json({
        success: false,
        message: "Blog not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Blog updated successfully",
      blog: updatedBlog,
    });

  } catch (error) {
    console.error("Blog Update Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};

exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;

    const blog = await BlogModel.findByIdAndDelete(id);

    if (!blog) {
      return res.status(404).json({ success: false, message: "Blog not found" });
    }

    res.status(200).json({ success: true, message: "Blog deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

exports.addBlogMultipleImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: "No images provided" });
    }

    const images = [];

    for (const file of req.files) {
      const uploaded = await uploadOnCloudinary(file.path, "blog");

      if (uploaded?.secure_url) {
        images.push(uploaded.secure_url);
      }

      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }

    return res.status(200).json({
      message: "Images uploaded successfully",
      images, 
    });

  } catch (error) {
    console.error("Error uploading images:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};