const CategoryModel = require('../models/category.model');
const { uploadOnCloudinary, deleteFromCloudinary } = require('../utils/cloudinary');
const fs = require('fs');

exports.addCategory = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!['admin', 'superadmin', 'employee'].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can add category." });
    }

    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Category title is required" });
    }

    const existingCategory = await CategoryModel.findOne({ title });
    if (existingCategory) {
      return res.status(400).json({ message: "Category already exists" });
    }

    let imageData = {};

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path, "category");
      if (uploaded) {
        imageData = {
          url: uploaded.secure_url,
          public_id: uploaded.public_id
        };
      }
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
    }

    const newCategory = new CategoryModel({
      title,
      image: imageData
    });

    await newCategory.save();

    return res.status(200).json({
      message: "Category added successfully",
      category: {
        id: newCategory._id,
        title: newCategory.title,
        image: newCategory.image
      }
    });

  } catch (error) {
    console.error("Add Category error:", error);
    return res.status(500).json({ message: "Internal server error", error: error.message });
  }
};


exports.getCategories = async (req, res) => {
  try {

    const userRole = req.user.role;
    if (!['admin','superadmin', 'employee'].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can get all categories." });
    }

    const categories = await CategoryModel.find();


    if (categories.length === 0) {
      return res.status(404).json({ message: "No categories found" });
    }


    return res.status(200).json({ categories });

  } catch (error) {

    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getActiveCategories = async (req, res) => {
  try{

    const categories = await CategoryModel.find({ isActive: true });

    if(!categories || categories.length === 0){
      return res.status(404).json({ message: "No active categories found" });
    }

    return res.status(200).json({ categories });

  }catch (error) {
    console.error("Error while fetching active categories:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }

}


exports.getCategoryById = async (req, res) => {
  try {

    const { id } = req.params;
    const category = await CategoryModel.findById(id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.status(200).json({ message: 'category retrieved successfully:', category });

  } catch {
    console.error("Error while fetching category By Id:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }

}

exports.updateCategory = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!['admin', 'superadmin', 'employee'].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can update category." });
    }

    const { id } = req.params;
    const { title, isActive } = req.body;

    const category = await CategoryModel.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (req.file) {
      const uploaded = await uploadOnCloudinary(req.file.path);
      if (uploaded) {
        if (category.image?.public_id) {
          await deleteFromCloudinary(category.image.public_id);
        }
        category.image = {
          url: uploaded.secure_url,
          public_id: uploaded.public_id,
        };
      }
    }

    if (title?.trim()) {
      const existingCategory = await CategoryModel.findOne({ title });
      if (existingCategory && existingCategory._id.toString() !== id) {
        return res.status(400).json({ message: "Another category with this title already exists" });
      }
      category.title = title.trim();
    }

    if (typeof isActive === 'boolean') {
      category.isActive = isActive;
    }

    await category.save();

    res.status(200).json({
      message: "Category updated successfully",
      category: {
        id: category._id,
        title: category.title,
        image: category.image,
        isActive: category.isActive,
      },
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.deleteCategory = async (req, res) => {
  try {

    const userRole = req.user.role;
    console.log(userRole)

    if (!['admin','superadmin', 'employee'].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can delete category." });
    }


    const { id } = req.params;

    const category = await CategoryModel.findById(id);
    if (!category) {
      return res.status(404).json({ message: "category not found" });
    }

    category.isActive = !category.isActive;
    await category.save();

    return res.status(200).json({
      message: `category is now ${category.isActive ? "active" : "inactive"}`,
      category,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Server error" });
  }
};

