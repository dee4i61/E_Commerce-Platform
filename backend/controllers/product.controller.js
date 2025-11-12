const { default: mongoose } = require("mongoose");
const path = require('path');
const xlsx = require('xlsx');
const fs = require('fs');
const CategoryModel = require("../models/category.model");
const MainProductModel = require("../models/mainProduct.model");
const SubProductModel = require("../models/subProduct.model");
const { uploadOnCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");
const emptyTempFolder = require("../utils/emptyTempFolder");

// Add product

// step 1 (add main product)
exports.addMainProduct = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can add products." });
    }

    const {
      title,
      description,
      ingridiant,
      category,
      faq,
      relatedProducts,
      customerType,
      metaTitle,
      metaDescription,
      customUrl
    } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ error: "Title, description, and category are required." });
    }

    const trimmedDesc = description.trim().split(/\s+/);
    if (trimmedDesc.length < 2) {
      return res.status(400).json({ error: "Description must be at least 2 words." });
    }

    const existingProduct = await MainProductModel.findOne({
      title: { $regex: `^${title.trim()}$`, $options: "i" },
    });
    if (existingProduct) {
      return res.status(409).json({ error: "Title must be unique." });
    }

    const categoryExists = await CategoryModel.findById(category);
    if (!categoryExists) {
      return res.status(404).json({ error: "Category not found." });
    }

    if (faq && !Array.isArray(faq)) {
      return res.status(400).json({ error: "FAQ must be an array." });
    }

    if (faq) {
      for (const item of faq) {
        if (!item.question || !item.answer) {
          return res.status(400).json({ error: "Each FAQ must have a question and an answer." });
        }
      }
    }

    let finalCustomerType = ['b2b', 'b2c'];
    if (customerType) {
      if (!Array.isArray(customerType)) {
        return res
          .status(400)
          .json({ error: "customerType must be an array." });
      }

      const validTypes = ["b2b", "b2c"];
      const isValid = customerType.every((type) => validTypes.includes(type));
      if (!isValid) {
        return res
          .status(400)
          .json({ error: "customerType must be 'b2b' or 'b2c'." });
      }

      finalCustomerType = customerType;
    }

    const sku = title.trim();

    const newProduct = await MainProductModel.create({
      title: title.trim(),
      description: description.trim(),
      ingridiant,
      category,
      sku,
      subproduct: [],
      minPrice: 0,
      maxPrice: 0,
      faq,
      relatedProducts: [],
      customerType: finalCustomerType,

      metaTitle: metaTitle?.trim() || title.trim(),
      metaDescription: metaDescription?.trim() || title.trim(),
      customUrl: customUrl?.trim() || sku.toLowerCase().replace(/\s+/g, "-")
    });

    if (relatedProducts && Array.isArray(relatedProducts)) {
      for (const item of relatedProducts) {
        const { mainProductId, subProductId } = item;

        const relatedMain = await MainProductModel.findById(mainProductId);
        if (!relatedMain) {
          return res.status(404).json({ error: `Main product not found: ${mainProductId}` });
        }

        const isValidSubProduct = relatedMain.subproduct.some(
          (sp) => sp.toString() === subProductId
        );

        if (!isValidSubProduct) {
          return res.status(400).json({
            error: `Subproduct ${subProductId} does not belong to main product ${mainProductId}`,
          });
        }

        newProduct.relatedProducts.push({ mainProductId, subProductId });
      }

      await newProduct.save();
    }

    res.status(201).json({ message: "Main product created.", product: newProduct });

  } catch (err) {
    console.error("Error creating main product:", err);
    res.status(500).json({ error: "Server error while creating main product." });
  }
};


// step 2 (add sub product to main product)
exports.addSubProductToMain = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can add products." });
    }

    const { subtitle, mrp, saleingPrice, customerType, tax } = req.body;
    const { mainProductId } = req.params;
    const files = req.files;
    let { keywords } = req.body;

    let keywordArray = [];

    if (Array.isArray(keywords)) {
      keywordArray = keywords;
    } else if (typeof keywords === "string") {
      keywordArray = keywords
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
    }

    if (!subtitle || !mrp || !saleingPrice || !files || files.length === 0) {
      return res.status(400).json({
        error: "Subtitle, images, mrp, and saleingPrice are required.",
      });
    }

    if (keywordArray.length === 0) {
      return res.status(400).json({ error: "At least one keyword is required." });
    }

    const invalidKeyword = keywordArray.some(
      (kw) => kw.length < 3 || /[^a-zA-Z0-9]/.test(kw)
    );

    if (invalidKeyword) {
      return res.status(400).json({
        error: "Keywords must be alphanumeric and at least 3 characters.",
      });
    }

    const mainProduct = await MainProductModel.findById(mainProductId).populate(
      "subproduct"
    );
    if (!mainProduct) {
      return res.status(404).json({ error: "Main product not found." });
    }

    const duplicateSub = await SubProductModel.findOne({
      _id: { $in: mainProduct.subproduct },
      subtitle: { $regex: `^${subtitle.trim()}$`, $options: "i" },
    });

    if (duplicateSub) {
      return res
        .status(409)
        .json({ error: "Subtitle already exists for this main product." });
    }

    if (mrp <= 0 || saleingPrice <= 0) {
      return res
        .status(400)
        .json({ error: "MRP and Selling Price must be greater than 0." });
    }

    const imageUploadResults = await Promise.all(
      files.map((file) => uploadOnCloudinary(file.path))
    );
    const images = imageUploadResults.map(({ secure_url, public_id }) => ({
      url: secure_url,
      public_id,
    }));

    const sku = `${mainProduct.sku} - ${subtitle}`;
    const discount = Math.max(
      0,
      (((mrp - saleingPrice) / mrp) * 100).toFixed(2)
    );

    let finalCustomerType = mainProduct.customerType;

    if (customerType) {
      let parsed = customerType;
      if (typeof customerType === "string") {
        parsed = customerType.split(",").map((c) => c.trim());
      }

      const allowed = ["b2b", "b2c"];
      const isValid =
        Array.isArray(parsed) && parsed.every((type) => allowed.includes(type));

      if (!isValid) {
        return res.status(400).json({
          error: "customerType must be an array with 'b2b' and/or 'b2c'.",
        });
      }

      finalCustomerType = parsed;
    }

    const newSubProduct = await SubProductModel.create({
      subtitle,
      image: images,
      sku,
      mrp,
      saleingPrice,
      discount,
      tax, 
      keywords: keywordArray,
      customerType: finalCustomerType,
      mainProduct: mainProductId 
    });

    mainProduct.subproduct.push(newSubProduct._id);
    await mainProduct.populate("subproduct");

    const allSaleingPrices = mainProduct.subproduct.map((sp) => sp.saleingPrice);
    mainProduct.minPrice = Math.min(...allSaleingPrices);
    mainProduct.maxPrice = Math.max(...allSaleingPrices);
    await mainProduct.save();

    res.status(201).json({
      message: "Sub-product added.",
      subProduct: newSubProduct,
    });
  } catch (err) {
    console.error("Subproduct error:", err);
    res.status(500).json({ error: "Server error while adding sub-product." });
  } finally {
    await emptyTempFolder();
  }
};


// main product

exports.updateMainProduct = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can update products." });
    }

    const { mainProductId } = req.params;

    console.log("Updating main product with ID:", req.body, mainProductId);

    const {
      title,
      description,
      ingridiant,
      category,
      faq,
      bestSaling,
      favorite,
      isActive,
      relatedProducts,
      customerType,
      metaTitle,
      metaDescription,
      customUrl
    } = req.body;

    const mainProduct = await MainProductModel.findById(mainProductId).populate("subproduct");
    if (!mainProduct)
      return res.status(404).json({ error: "Main product not found." });

    if (title && title.trim().toLowerCase() !== mainProduct.title.toLowerCase()) {
      const existing = await MainProductModel.findOne({
        title: { $regex: `^${title.trim()}$`, $options: "i" },
      });
      if (existing)
        return res.status(409).json({ error: "Title already exists." });
    }

    if (description && description.trim().split(/\s+/).length < 2) {
      return res
        .status(400)
        .json({ error: "Description must have at least 2 words." });
    }

    if (category) {
      const catExists = await CategoryModel.findById(category);
      if (!catExists)
        return res.status(404).json({ error: "Category not found." });
    }

    if (faq) {
      if (!Array.isArray(faq)) {
        return res.status(400).json({ error: "FAQ must be an array." });
      }
      for (const item of faq) {
        if (!item.question || !item.answer) {
          return res
            .status(400)
            .json({ error: "Each FAQ must have a question and an answer." });
        }
      }
    }


    if (customerType) {
      let parsed = customerType;
      if (typeof customerType === "string") {
        parsed = customerType.split(",").map((c) => c.trim());
      }

      const allowedTypes = ["b2b", "b2c"];
      const isValid =
        Array.isArray(parsed) &&
        parsed.every((type) => allowedTypes.includes(type));
      if (!isValid) {
        return res.status(400).json({
          error: "customerType must be an array with 'b2b' and/or 'b2c'.",
        });
      }

      mainProduct.customerType = parsed;
    }


    const newTitle = title?.trim() || mainProduct.title;
    const newSku = newTitle;
    mainProduct.title = newTitle;
    mainProduct.sku = newSku;


    mainProduct.description = description?.trim() || mainProduct.description;
    mainProduct.ingridiant = ingridiant || mainProduct.ingridiant;
    mainProduct.category = category || mainProduct.category;
    if (faq) mainProduct.faq = faq;
    if (typeof bestSaling === 'boolean') mainProduct.bestSaling = bestSaling;
    if (typeof favorite === 'boolean') mainProduct.favorite = favorite;
    if (typeof isActive === 'boolean') mainProduct.isActive = isActive;


    mainProduct.metaTitle = metaTitle?.trim() || newTitle;
    mainProduct.metaDescription = metaDescription?.trim() || newTitle;
    mainProduct.customUrl = customUrl?.trim() || `${newTitle.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`;


    for (const sub of mainProduct.subproduct) {
      const sp = await SubProductModel.findById(sub._id);
      if (sp) {
        const subtitle = sp.subtitle;
        sp.sku = `${newSku}-${subtitle}`;
        await sp.save();
      }
    }


    if (req.body.hasOwnProperty('relatedProducts')) {
      if (Array.isArray(relatedProducts)) {
        if (relatedProducts.length === 0) {
          mainProduct.relatedProducts = [];
        } else {
          const validatedRelatedProducts = [];

          for (const item of relatedProducts) {
            const { mainProductId, subProductId } = item;

            const relatedMain = await MainProductModel.findById(mainProductId);
            if (!relatedMain) {
              return res.status(404).json({
                error: `Related main product not found: ${mainProductId}`,
              });
              return res.status(404).json({
                error: `Related main product not found: ${mainProductId}`,
              });
            }

            const isValidSubProduct = relatedMain.subproduct.some(
              (sp) => sp.toString() === subProductId
            );

            if (!isValidSubProduct) {
              return res.status(400).json({
                error: `Subproduct ${subProductId} does not belong to main product ${mainProductId}`,
              });
            }

            validatedRelatedProducts.push({ mainProductId, subProductId });
          }

          mainProduct.relatedProducts = validatedRelatedProducts;
        }
      } else {
        return res.status(400).json({ error: "relatedProducts must be an array." });
      }
    }

    await mainProduct.save();
    res.status(200).json({
      message: "Main product updated successfully.",
      product: mainProduct,
    });
    res.status(200).json({
      message: "Main product updated successfully.",
      product: mainProduct,
    });
  } catch (err) {
    console.error("Error updating main product:", err);
    res.status(500).json({ error: "Server error while updating main product." });
  }
};

// sub product
exports.updateSubProduct = async (req, res) => {
  try {
    const userRole = req.user.role;
    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can update products." });
    }

    const { subProductId, mainProductId } = req.params;
    const {
      subtitle,
      mrp,
      saleingPrice,
      keywords,
      highlights,
      isActive,
      customerType,
      tax, 
    } = req.body;
    const files = req.files;


    console.log("producr keywords::", keywords);

    if (!subProductId || !mainProductId) {
      return res
        .status(400)
        .json({ error: "Sub-product ID and main product ID are required." });
    }

    const subProduct = await SubProductModel.findById(subProductId);
    if (!subProduct)
      return res.status(404).json({ error: "Sub-product not found." });

    const mainProduct = await MainProductModel.findById(mainProductId).populate(
      "subproduct"
    );
    if (!mainProduct)
      return res.status(404).json({ error: "Main product not found." });

     subProduct.mainProduct = subProduct.mainProduct || mainProduct._id;

    if (
      subtitle &&
      subtitle.trim().toLowerCase() !== subProduct.subtitle.toLowerCase()
    ) {
      const duplicate = await SubProductModel.findOne({
        _id: { $in: mainProduct.subproduct },
        subtitle: { $regex: `^${subtitle.trim()}$`, $options: "i" },
      });

      if (duplicate) {
        return res
          .status(409)
          .json({ error: "Subtitle already exists for this main product." });
      }
    }

    if (mrp && mrp <= 0) {
      return res.status(400).json({ error: "MRP must be greater than 0." });
    }

    if (saleingPrice && saleingPrice <= 0) {
      return res
        .status(400)
        .json({ error: "Selling price must be greater than 0." });
    }

    if (tax && tax < 0) {
      return res.status(400).json({ error: "Tax cannot be negative." });
    }

    if (keywords) {
      const invalid = keywords.some(
        (k) => k.length < 3 || /[^a-zA-Z0-9]/.test(k)
      );
      if (invalid) {
        return res
          .status(400)
          .json({ error: "Keywords must be alphanumeric and ≥3 characters." });
      }
       subProduct.keywords = keywords;
    }

    if (customerType) {
      let parsedType = customerType;
      if (typeof customerType === "string") {
        parsedType = customerType.split(",").map((c) => c.trim());
      }
      const allowed = ["b2b", "b2c"];
      const isValid =
        Array.isArray(parsedType) &&
        parsedType.every((c) => allowed.includes(c));
      if (!isValid) {
        return res.status(400).json({
          error: "customerType must be ['b2b'], ['b2c'], or ['b2b','b2c'].",
        });
      }
      subProduct.customerType = parsedType;
    }

    if (files && files.length > 0) {
      const uploadedImages = await Promise.all(
        files.map((file) => uploadOnCloudinary(file.path))
      );

      const newImages = uploadedImages.map(({ secure_url, public_id }) => ({
        url: secure_url,
        public_id,
      }));

      if (Array.isArray(subProduct.image)) {
        subProduct.image.push(...newImages);
      } else {
        subProduct.image = newImages;
      }
    }

    const updatedSubtitle = subtitle?.trim() || subProduct.subtitle;
    const updatedMRP = mrp || subProduct.mrp;
    const updatedSP = saleingPrice || subProduct.saleingPrice;
    const updatedDiscount = Math.max(
      0,
      Math.round(((updatedMRP - updatedSP) / updatedMRP) * 100)
    );

    subProduct.subtitle = updatedSubtitle;
    subProduct.sku = `${mainProduct.sku} - ${updatedSubtitle}`;
    subProduct.mrp = updatedMRP;
    subProduct.saleingPrice = updatedSP;
    subProduct.discount = updatedDiscount;
    subProduct.mainProduct = mainProductId;
    if (keywords) subProduct.keywords = keywords;
    if (typeof tax !== "undefined") subProduct.tax = tax; 

    if (typeof highlights !== "undefined") {
      subProduct.highlights = highlights === "true" || highlights === true;
    }

    if (typeof isActive !== "undefined") {
      subProduct.isActive = isActive === "true" || isActive === true;
    }

    await subProduct.save();

    const siblingPrices = await SubProductModel.find({
      _id: { $in: mainProduct.subproduct },
    });
    const allPrices = siblingPrices.map((sp) => sp.saleingPrice);
    mainProduct.minPrice = Math.min(...allPrices);
    mainProduct.maxPrice = Math.max(...allPrices);
    await mainProduct.save();

    res
      .status(200)
      .json({ message: "Sub-product updated successfully.", subProduct });
  } catch (err) {
    console.error("Error updating sub-product:", err);
    res.status(500).json({ error: "Server error while updating sub-product." });
  } finally {
    try {
      await emptyTempFolder();
    } catch (err) {
      console.error("Failed to empty temp folder:", err.message);
    }
  }
};


exports.deleteSubProductImage = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can delete subproduct images." });
    }

    const { id } = req.params;
    const { public_id } = req.body;

    if (!public_id) {
      return res.status(400).json({ error: "public_id is required." });
    }

    const subProduct = await SubProductModel.findById(id);
    if (!subProduct) {
      return res.status(404).json({ error: "Subproduct not found." });
    }

    const imageIndex = subProduct.image.findIndex(
      (img) => img.public_id === public_id
    );
    if (imageIndex === -1) {
      return res.status(404).json({ error: "Image not found in subproduct." });
    }

    await deleteFromCloudinary(public_id);

    subProduct.image.splice(imageIndex, 1);
    await subProduct.save();

    res
      .status(200)
      .json({ message: "Image deleted successfully.", subProduct });
  } catch (err) {
    console.error("Error deleting subproduct image:", err);
    res
      .status(500)
      .json({ error: "Server error while deleting subproduct image." });
  }
};

exports.getBestSellingProducts = async (req, res) => {
  try {
    const products = await MainProductModel.find({
      bestSaling: true,
      isActive: true,
    })
      .select("title sku metaTitle metaDescription customUrl category subproduct reviews")
      .populate("category")
      .populate({
        path: "subproduct",
        match: { isActive: true },
      })
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image",
      });

    const filtered = products.filter((p) => p.subproduct?.length > 0);

    res.status(200).json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error) {
    console.error("Error fetching best selling products:", error.message);
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};


exports.getAllProducts = async (req, res) => {
  try {
    const products = await MainProductModel.find({ isActive: true })
      .select("title sku metaTitle metaDescription customUrl category subproduct reviews relatedProducts")
      .populate("subproduct")
      .populate("category", "title")
      .populate({
        path: "relatedProducts.mainProductId",
        select: "title sku minPrice maxPrice",
      })
      .populate({
        path: "relatedProducts.subProductId",
        select: "subtitle sku image saleingPrice discount tax",
      })
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image",
      })
      .lean();

    return res.status(200).json({
      success: true,
      count: products.length,
      results: products,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Server error while fetching products." });
  }
};


exports.getAllActiveProducts = async (req, res) => {
  try {
    console.log('first', req.query)
    console.log('req.query', req.query)
    const {
      search = "",
      category,
      page = 1,
      limit = 10,
      minPrice,
      maxPrice,
      bestSaling,
      sortPrice, 
      sortRating,
      minRating,   
    } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const trimmedSearch = search.trim().toLowerCase();
    const searchRegex = trimmedSearch ? new RegExp(trimmedSearch, "i") : null;

    let matchedSubProductIds = [];
    if (searchRegex) {
      const subproducts = await SubProductModel.find({
        customerType: "b2c",
        keywords: { $regex: searchRegex },
      }).select("_id");
      matchedSubProductIds = subproducts.map((sp) => sp._id);
    }

    const query = {
      isActive: true,
      "subproduct.0": { $exists: true },
      customerType: "b2c",
    };

    if (searchRegex) {
      query.$or = [
        { title: searchRegex },
        { ingridiant: searchRegex },
        { description: searchRegex },
        ...(matchedSubProductIds.length > 0
          ? [{ subproduct: { $in: matchedSubProductIds } }]
          : []),
      ];
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    }

    if (minPrice || maxPrice) {
      query.minPrice = {};
      if (minPrice) query.minPrice.$gte = Number(minPrice);
      if (maxPrice) query.minPrice.$lte = Number(maxPrice);
    }


    let sortOption = {};
    if (sortPrice === "asc") {
      sortOption.minPrice = 1; 
    } else if (sortPrice === "desc") {
      sortOption.minPrice = -1;
    }

    let sortObj = {};

    if (bestSaling === "true") {
      sortObj.bestSaling = -1;
    }

    if (sortPrice) {
      // sort by minPrice (main product) or subproduct.saleingPrice
      sortObj.minPrice = sortPrice === "asc" ? 1 : -1;
    }
    if (sortRating) {
      sortObj.avgRating = sortRating === "desc" ? -1 : 1;
    }

    if (minRating) {
      query.avgRating = { $gte: Number(minRating) };
    }

    const products = await MainProductModel.find(query)
      .select(
        "title sku metaTitle metaDescription customUrl category subproduct reviews relatedProducts minPrice maxPrice"
      )
      .populate({
        path: "subproduct",
        match: {
          isActive: true,
          customerType: "b2c",
        },
      })
      .populate("category", "title")
      .populate({
        path: "relatedProducts.mainProductId",
        select: "title sku minPrice maxPrice",
      })
      .populate({
        path: "relatedProducts.subProductId",
        match: { customerType: "b2c" },
        select: "subtitle sku image saleingPrice discount tax",
      })
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image",
      })
      .sort(sortOption)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await MainProductModel.countDocuments(query);

    const filteredProducts = products.filter(
      (product) => product.subproduct?.length > 0
    );

    return res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      results: filteredProducts,
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Server error while fetching products." });
  }
};


exports.getProductByCustomUrl = async (req, res) => {
  try {
    const { customUrl } = req.params;

    if (!customUrl || typeof customUrl !== 'string') {
      return res.status(400).json({ error: 'Invalid or missing custom URL.' });
    }

    const product = await MainProductModel.findOne({ customUrl: customUrl.trim() })
      .populate("subproduct")
      .populate("category", "title")
      .populate({
        path: "relatedProducts.mainProductId",
        select: "title sku minPrice maxPrice",
      })
      .populate({
        path: "relatedProducts.subProductId",
        select: "subtitle sku saleingPrice discount image mrp tax",
      })
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image",
      });

    if (!product) {
      return res.status(404).json({ error: "Product not found with given custom URL." });
    }

    return res.status(200).json({ product });

  } catch (error) {
    console.error("Error fetching product by customUrl:", error);
    res.status(500).json({ error: "Server error while fetching product." });
  }
};


exports.getAllProductsByAdmin = async (req, res) => {
  try {
    const user = req.user;
    const { search = "", category, page = 1, limit = 10 } = req.query;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    if (search.trim() && search.trim().length < 3) {
      return res.status(400).json({
        error: "Search term must be at least 3 characters.",
      });
    }

    const searchRegex = new RegExp(search.trim(), "i");

    let matchedSubProductIds = [];
    if (search) {
      const matchedSubProducts = await SubProductModel.find({
        keywords: searchRegex,
      }).select("_id");
      matchedSubProductIds = matchedSubProducts.map((sp) => sp._id);
    }

    const query = {};
    if (search) {
      query.$or = [
        { title: searchRegex },
        { ingridiant: searchRegex },
        { description: searchRegex },
        { subproduct: { $in: matchedSubProductIds } },
      ];
    }

    if (!(user.role === "admin" || user.role === "superadmin")) {
      query.isActive = true;
    }

    if (category && mongoose.Types.ObjectId.isValid(category)) {
      query.category = category;
    }

    const total = await MainProductModel.countDocuments(query);

    let mongoQuery = MainProductModel.find(query)
      .populate("subproduct")
      .populate("category", "title")
      .populate({
        path: "relatedProducts.mainProductId",
        select: "title sku minPrice maxPrice",
      })
      .populate({
        path: "relatedProducts.subProductId",
        select: "subtitle sku saleingPrice discount image tax",
      })
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image",
      });

    if (!search) {
      mongoQuery = mongoQuery.skip(skip).limit(parseInt(limit));
    }

    let products = await mongoQuery.lean();

    const seenIds = new Set();
    const uniqueProducts = [];
    for (const product of products) {
      const idStr = product._id.toString();
      if (!seenIds.has(idStr)) {
        seenIds.add(idStr);
        uniqueProducts.push(product);
      }
    }

    return res.status(200).json({
      total,
      page: parseInt(page),
      limit: search ? total : parseInt(limit),
      totalPages: search ? 1 : Math.ceil(total / limit),
      results: uniqueProducts,
    });
  } catch (error) {
    console.error("Error fetching all products by admin:", error);
    return res.status(500).json({
      error: "Server error while fetching all products.",
    });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const userRole = req.user.role;

    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res
        .status(403)
        .json({ error: "Only admin or staff can delete products." });
    }

    const { id } = req.params;

    const product = await MainProductModel.findById(id).populate("subproduct");
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    const newStatus = !product.isActive;
    product.isActive = newStatus;
    await product.save();

    await SubProductModel.updateMany(
      { _id: { $in: product.subproduct } },
      { isActive: newStatus }
    );

    const statusText = newStatus ? "restored" : "soft-deleted";

    return res.status(200).json({
      message: `Product ${statusText} successfully, including subproducts.`,
    });
  } catch (error) {
    console.error("Error soft-deleting product:", error);
    res
      .status(500)
      .json({ error: "Server error while soft-deleting product." });
  }
};

exports.getProductSuggestions = async (req, res) => {
  try {
    const { search = "" } = req.query;

    if (search.trim().length < 3) {
      return res
        .status(400)
        .json({ error: "Search term must be at least 3 characters." });
    }

    const trimmedSearch = search.trim();
    const searchRegex = new RegExp(trimmedSearch, "i");

    const titles = await MainProductModel.find({ title: searchRegex }).select(
      "title"
    );
    const keywordsDocs = await SubProductModel.find({
      keywords: { $in: [searchRegex] },
    }).select("keywords");

    const suggestionsSet = new Set([
      ...titles.map((t) => t.title),
      ...keywordsDocs.flatMap((doc) =>
        doc.keywords.filter((word) => searchRegex.test(word))
      ),
    ]);

    const sortedSuggestions = [...suggestionsSet].sort((a, b) => {
      const aStarts = a.toLowerCase().startsWith(trimmedSearch.toLowerCase())
        ? 0
        : 1;
      const bStarts = b.toLowerCase().startsWith(trimmedSearch.toLowerCase())
        ? 0
        : 1;
      return aStarts - bStarts || a.localeCompare(b);
    });

    res.status(200).json({ suggestions: sortedSuggestions.slice(0, 10) });
  } catch (error) {
    console.error("Suggestion API error:", error);
    res.status(500).json({ error: "Error getting suggestions" });
  }
};

exports.boughtTogether = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "Invalid product ID." });
    }

    const currentProduct = await MainProductModel.findById(productId)
      .populate("category", "title")
      .populate({
        path: "subproduct",
        match: { isActive: true },
      });

    if (!currentProduct || !currentProduct.category) {
      return res
        .status(404)
        .json({ error: "Product not found or category missing." });
    }

    const similarProducts = await MainProductModel.find({
      _id: { $ne: productId },
      category: currentProduct.category._id,
      isActive: true,
    })
      .limit(2) //optional limit to avoid too many results
      .populate("category", "title")
      .populate({
        path: "subproduct",
        match: { isActive: true },
      });

    const boughtTogether = [currentProduct, ...similarProducts];

    res.status(200).json({
      success: true,
      count: boughtTogether.length,
      boughtTogether,
    });
  } catch (error) {
    console.error("Error fetching similar products:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching similar products." });
  }
};

exports.getNewArrivalProducts = async (req, res) => {
  try {
    const products = await MainProductModel.find({
      isActive: true,
      "subproduct.0": { $exists: true },
    })
      .sort({ createdAt: -1 })
      .limit(4)
      .populate({
        path: "subproduct",
        match: { isActive: true },
      })
      .populate("category", "title")
      .populate({
        path: "relatedProducts.mainProductId",
        select: "title sku minPrice maxPrice",
      })
      .populate({
        path: "relatedProducts.subProductId",
        select: "subtitle sku image saleingPrice discount tax",
      })
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image",
      })
      .lean();

    const filterProducts = products.filter(
      (product) => product.subproduct?.length > 0
    );

    res.status(200).json({
      total: filterProducts.length,
      results: filterProducts,
    });
  } catch (error) {
    console.error("Error fetching new arrivals:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching new arrivals." });
  }
};

exports.getActiveProductsByCustomerType = async (req, res) => {
  try {
    const { type } = req.params;

    if (!["b2b", "b2c"].includes(type)) {
      return res
        .status(400)
        .json({ error: "Invalid customer type. Use 'b2b' or 'b2c'." });
    }

    const mainProducts = await MainProductModel.find({
      isActive: true,
      customerType: type
    })
      .populate({
        path: 'subproduct',
        match: { isActive: true, customerType: type },
      })
      .populate("category", "title")
      .populate({
        path: "reviews",
        match: { isActive: true },
        select: "rating review_message name customer_id createdAt image"
      })
      .select("title sku minPrice maxPrice customUrl metaTitle metaDescription subproduct category reviews")
      .lean();

    const filtered = mainProducts.filter(
      (mp) => mp.subproduct && mp.subproduct.length > 0
    );

    res.status(200).json({
      message: `Active ${type.toUpperCase()} products fetched successfully.`,
      products: filtered,
    });
  } catch (err) {
    console.error("Error fetching products by customerType:", err);
    res.status(500).json({ error: "Server error while fetching products." });
  }
};


exports.importMainProducts = async (req, res) => {
  try {
    const userRole = req.user.role;
    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      return res.status(403).json({ success: false, error: "Only admin or staff can import products." });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: "No Excel file uploaded. Please upload a valid file." });
    }

    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    if (!rows.length) {
      return res.status(400).json({ success: false, error: "Excel file is empty. Please provide data." });
    }

    const normalizeCategoryName = (name) => {
      return name
        ?.trim()
        .replace(/\(.*?\)/g, "")
        .replace(/\s+/g, " ")
        .replace(/[“”‘’]/g, '"')
        .replace(/[‐-‒–—―]/g, "-")
        .trim();
    };
    let insertedCount = 0;
    let skipped = [];

    for (let i = 0; i < rows.length; i++) {
      try {
        const row = rows[i];
        const title = row.Title?.trim();
        const description = row.Description?.trim();
        const ingridiant = row.Ingridiant || "";
        const categoryName = row.CategoryName?.trim();
        const minPrice = Number(row.MinPrice) || 0;
        const maxPrice = Number(row.MaxPrice) || 0;
        const faqString = row.FAQ ? row.FAQ.trim() : "";
        const customerType = row.CustomerType ? row.CustomerType.split(",").map(s => s.trim().toLowerCase()) : [];
        const metaTitle = row.MetaTitle;
        const metaDescription = row.MetaDescription;
        const customUrl = row.CustomUrl;

        if (!title || !description || !categoryName) {
          skipped.push({ row: i + 1, title, reason: "Missing required fields (Title, Description, CategoryName)" });
          continue;
        }

        if (description.split(/\s+/).length < 2) {
          skipped.push({ row: i + 1, title, reason: "Description must contain at least 2 words" });
          continue;
        }

        const existing = await MainProductModel.findOne({ title: { $regex: `^${title}$`, $options: "i" } });
        if (existing) {
          skipped.push({ row: i + 1, title, reason: "Duplicate product title" });
          continue;
        }


        const cleanCategoryName = normalizeCategoryName(categoryName);

        const categoryDoc = await CategoryModel.findOne({
          title: { $regex: cleanCategoryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" }
        }).select("_id");


        if (minPrice < 0 || maxPrice < 0) {
          skipped.push({ row: i + 1, title, reason: "Prices must be positive numbers" });
          continue;
        }
        if (minPrice > maxPrice) {
          skipped.push({ row: i + 1, title, reason: "MinPrice cannot be greater than MaxPrice" });
          continue;
        }

        let faq = [];
        if (faqString) {
          faq = faqString.split(",").map(pair => {
            const [q, a] = pair.split("|").map(s => s.replace(/^Q:|A:/, "").trim());
            const cleanQuestion = q.replace(/[^a-zA-Z0-9\s\?\.\!]/g, "");
            const cleanAnswer = (a || "Not provided").replace(/[^a-zA-Z0-9\s\?\.\!]/g, "");
            return { question: cleanQuestion, answer: cleanAnswer };
          });
        }

        let finalCustomerType = ["b2b", "b2c"];
        if (customerType.length > 0) {
          const validTypes = ["b2b", "b2c"];
          const isValid = customerType.every((t) => validTypes.includes(t));
          if (!isValid) {
            skipped.push({ row: i + 1, title, reason: "Invalid CustomerType, allowed values: b2b, b2c" });
            continue;
          }
          finalCustomerType = customerType;
        }

        await MainProductModel.create({
          title,
          sku: title,
          description,
          ingridiant,
          category: categoryDoc._id,
          minPrice,
          maxPrice,
          faq,
          customerType: finalCustomerType,
          metaTitle: metaTitle?.trim() || title,
          metaDescription: metaDescription?.trim() || title,
          customUrl: customUrl?.trim() || title.toLowerCase().replace(/\s+/g, "-"),
        });

        insertedCount++;
      } catch (rowError) {
        skipped.push({ row: i + 1, title: rows[i]?.Title, reason: `Unexpected error: ${rowError.message}` });
      }
    }

    if (insertedCount === 0) {
      return res.status(400).json({ success: false, message: "No products were imported.", skipped });
    }

    res.json({ success: true, message: `${insertedCount} main products imported successfully`, skipped });
  } catch (err) {
    console.error("Error importing main products:", err);
    res.status(500).json({ success: false, error: `Server error while importing main products: ${err.message}` });
  }
};

exports.importSubProductsFromExcel = async (req, res) => {
  try {
    const userRole = req.user.role;
    if (!["admin", "superadmin", "employee"].includes(userRole)) {
      throw new Error("Only admin or staff can import sub-products.");
    }

    if (!req.file) {
      throw new Error("No Excel file uploaded.");
    }

    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const rows = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    let insertedCount = 0;
    let skipped = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const subtitle = row.Subtitle?.trim();
      const mrp = Number(row.MRP) || 0;
      const saleingPrice = Number(row.SellingPrice) || 0;
      const tax = Number(row.Tax) || 0; 
      const keywordsRaw = row.Keywords || "";
      const customerTypeRaw = row.CustomerType || "";
      const mainTitle = row.MainTitle?.trim();

      if (!subtitle || !mainTitle || mrp <= 0 || saleingPrice <= 0) {
        skipped.push({ row: i + 1, subtitle, reason: "Missing required fields" });
        continue;
      }

      if (tax < 0) {
        skipped.push({ row: i + 1, subtitle, reason: "Invalid tax value" });
        continue;
      }

      let keywordArray = keywordsRaw
        .split(",")
        .map(k => k.trim())
        .filter(Boolean);

      if (keywordArray.length === 0) {
        skipped.push({ row: i + 1, subtitle, reason: "Invalid keywords" });
        continue;
      }

      let customerTypes = customerTypeRaw.split(",").map(c => c.trim().toLowerCase()).filter(Boolean);
      if (customerTypes.length === 0) customerTypes = ["b2b", "b2c"];
      const allowed = ["b2b", "b2c"];
      if (!customerTypes.every(type => allowed.includes(type))) {
        skipped.push({ row: i + 1, subtitle, reason: "Invalid customer type" });
        continue;
      }

      const mainProduct = await MainProductModel.findOne({
        title: { $regex: `^${mainTitle}$`, $options: "i" }
      }).populate("subproduct");

      if (!mainProduct) {
        skipped.push({ row: i + 1, subtitle, reason: "Main product not found" });
        continue;
      }

      const duplicateSub = await SubProductModel.findOne({
        _id: { $in: mainProduct.subproduct },
        subtitle: { $regex: `^${subtitle}$`, $options: "i" },
      });
      if (duplicateSub) {
        skipped.push({ row: i + 1, subtitle, reason: "Duplicate subtitle" });
        continue;
      }

      const discount = Math.max(0, Math.round(((mrp - saleingPrice) / mrp) * 100));
      const sku = `${mainProduct.title} - ${subtitle}`.trim();

      const newSubProduct = await SubProductModel.create({
        subtitle,
        sku,
        mrp,
        saleingPrice,
        discount,
        tax, 
        keywords: keywordArray,
        customerType: customerTypes
      });

      mainProduct.subproduct.push(newSubProduct._id);

      const allPrices = await SubProductModel.find({ _id: { $in: mainProduct.subproduct } }).select("saleingPrice");
      const pricesArray = allPrices.map(sp => sp.saleingPrice);
      pricesArray.push(saleingPrice);

      mainProduct.minPrice = Math.min(...pricesArray);
      mainProduct.maxPrice = Math.max(...pricesArray);

      await mainProduct.save();
      insertedCount++;
    }

    if (insertedCount === 0) {
      return res.status(400).json({
        success: false,
        message: "No sub-products imported.",
        skipped
      });
    }

    res.status(200).json({
      success: true,
      message: `${insertedCount} sub-products imported successfully`,
      skipped
    });

  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};


