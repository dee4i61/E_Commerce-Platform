const fs = require("fs");
const jwt = require("jsonwebtoken");
const QueryModel = require("../models/query.model");
const { uploadOnCloudinary } = require("../utils/cloudinary");
const OrderModel = require("../models/order.model");
const SubProduct = require("../models/subProduct.model");
const RFQModel = require("../models/rfq.model");

exports.addB2bQuery = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user._id) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    const { message, query_type, rfqId, productId, other_query_type } = req.body;

    const name = `${user.fullname?.firstname || ""} ${user.fullname?.lastname || ""
      }`.trim();
    const email = user.email;
    const phone_no = user.phoneNo;

    if (!message || !query_type) {
      return res.status(400).json({ message: "All fields are required" });
    }

    let rfqRef = null;

    if (query_type === "Order") {
      if (!rfqId)
        return res.status(400).json({ message: "RFQ ID is required" });

      let rfq;
      if (/^[a-f\d]{24}$/i.test(rfqId)) {
        rfq = await RFQModel.findOne({ _id: rfqId });
      } else {
        const formattedId = rfqId.startsWith("RFQ-") ? rfqId : `RFQ-${rfqId}`;
        rfq = await RFQModel.findOne({ req_id: formattedId });
      }

      if (!rfq || rfq.customer_id.toString() !== user._id.toString()) {
        return res.status(400).json({ message: "Invalid RFQ ID" });
      }

      rfqRef = rfq._id;

      if (productId) {
        return res.status(400).json({
          message: "Product ID not allowed in Order (RFQ) query",
        });
      }
    }

    if (query_type === "Product") {
      if (!productId)
        return res.status(400).json({ message: "Product ID is required" });

      const product = await SubProduct.findById(productId);
      if (!product)
        return res.status(400).json({ message: "Invalid Product ID" });

      if (rfqId) {
        return res.status(400).json({
          message: "RFQ ID not allowed in Product query",
        });
      }
    }

    if (query_type === "Other") {
      if (!rfqId && !productId) {
        return res.status(400).json({
          message: "At least one of RFQ ID or Product ID is required",
        });
      }

      if (!other_query_type || other_query_type.trim() === "") {
        return res.status(400).json({
          message: "Other query description is required",
        });
      }

      if (rfqId) {
        let rfq;
        if (/^[a-f\d]{24}$/i.test(rfqId)) {
          rfq = await RFQModel.findOne({ _id: rfqId });
        } else {
          const formattedId = rfqId.startsWith("RFQ-") ? rfqId : `RFQ-${rfqId}`;
          rfq = await RFQModel.findOne({ req_id: formattedId });
        }

        if (!rfq || rfq.customer_id.toString() !== user._id.toString()) {
          return res
            .status(400)
            .json({ message: "Invalid RFQ ID in Other query" });
        }

        rfqRef = rfq._id;
      }

      if (productId) {
        const product = await SubProduct.findById(productId);
        if (!product) {
          return res
            .status(400)
            .json({ message: "Invalid Product ID in Other query" });
        }
      }
    }

    const uploadedImages = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadOnCloudinary(file.path);
        if (result) {
          uploadedImages.push({
            url: result.secure_url,
            public_id: result.public_id,
          });
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }
      }
    }

    const newQuery = new QueryModel({
      name,
      email,
      phone_no,
      message,
      customer_type: "b2b",
      customer_id: user._id,
      query_type,
      rfq: query_type === "Order" || query_type === "Other" ? rfqRef : null,
      product:
        query_type === "Product" || query_type === "Other" ? productId : null,
      images: uploadedImages,
      other_query_type: query_type === "Other" ? other_query_type : undefined,
    });

    await newQuery.save();

    res.status(201).json({
      message: "Query submitted successfully",
      query: newQuery,
    });
  } catch (error) {
    console.error("B2B Query Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.addQuery = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user._id) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    if (!user.email || user.email.trim() === "") {
      return res.status(400).json({
        message: "Please update your profile with an email before submitting a query",
      });
    }

    const { message, query_type, orderId, productId, other_query_type } =
      req.body;

    const name = `${user.fullname?.firstname || ""} ${user.fullname?.lastname || ""
      }`.trim();
    const email = user.email;
    const phone_no = user.phoneNo;

    if (!message || !query_type) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (query_type === "Order") {
      if (!orderId) {
        return res.status(400).json({ message: "Order ID is required" });
      }

      const order = await OrderModel.findOne({
        _id: orderId,
        customer_id: user._id,
      });

      if (!order) {
        return res.status(400).json({ message: "Invalid Order ID" });
      }

      if (productId) {
        return res
          .status(400)
          .json({ message: "Product ID not allowed in Order query" });
      }
    }

    if (query_type === "Product") {
      // if (!productId) {
      //   return res.status(400).json({ message: "Product ID is required" });
      // }

      // const product = await SubProduct.findById(productId);
      // if (!product) {
      //   return res.status(400).json({ message: "Invalid Product ID" });
      // }

      // if (orderId) {
      //   return res
      //     .status(400)
      //     .json({ message: "Order ID not allowed in Product query" });
      // }
    }

    if (query_type === "Other") {
      // if (!orderId && !productId) {
      //   return res.status(400).json({
      //     message:
      //       "At least one of Order or Product ID is required for Other query",
      //   });
      // }

      if (!other_query_type || other_query_type.trim() === "") {
        return res.status(400).json({
          message: "Other query description is required",
        });
      }

      // if (orderId) {
      //   const order = await OrderModel.findOne({
      //     _id: orderId,
      //     customer_id: user._id,
      //   });
      //   if (!order) {
      //     return res.status(400).json({
      //       message: "Invalid Order ID in Other query",
      //     });
      //   }
      // }

      // if (productId) {
      //   const product = await SubProduct.findById(productId);
      //   if (!product) {
      //     return res.status(400).json({
      //       message: "Invalid Product ID in Other query",
      //     });
      //   }
      // }
    }

    const uploadedImages = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadOnCloudinary(file.path);
        if (result) {
          uploadedImages.push({
            url: result.secure_url,
            public_id: result.public_id,
          });

          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }
      }
    }

    const newQuery = new QueryModel({
      name,
      email,
      phone_no,
      message,
      customer_type: "b2c",
      customer_id: user._id,
      query_type,
      order: query_type === "Order" || query_type === "Other" ? orderId : null,
      product:
        query_type === "Product" || query_type === "Other" ? productId : null,
      other_query_type: query_type === "Other" ? other_query_type : undefined,
      images: uploadedImages,
    });

    await newQuery.save();

    res.status(201).json({
      message: "Query submitted successfully",
      query: newQuery,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


exports.getAllQueries = async (req, res) => {
  try {
    const queries = await QueryModel.find().sort({ createdAt: -1 })
    .select("-__v");
    res.status(200).json({ queries });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getAllB2bQueries = async (req, res) => {
  try {
    const queries = await QueryModel.find({ customer_type: "b2b" }).sort({
      createdAt: -1,
    })
    .select("-__v");
    res.status(200).json({ queries });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getQueriesByB2cUser = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user._id) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    const queries = await QueryModel.find({ customer_id: user._id }).sort({
      createdAt: -1,
    }).select("-__v");

    res.status(200).json({
      message: "User queries fetched successfully",
      total: queries.length,
      queries,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getQueriesByB2bUser = async (req, res) => {
  try {
    const user = req.user;

    if (!user || !user._id) {
      return res.status(401).json({ message: "Unauthorized: User not found" });
    }

    const queries = await QueryModel.find({ customer_id: user._id }).sort({
      createdAt: -1,
    }).select("-__v");

    res.status(200).json({
      message: "B2B user queries fetched successfully",
      total: queries.length,
      queries,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.respondToQuery = async (req, res) => {
  try {
    const { id } = req.params;
    const { res_message } = req.body;
    const staffId = req.user._id;

    if (!res_message) {
      return res.status(400).json({ message: "Response message is required" });
    }

    const query = await QueryModel.findById(id);
    if (!query) return res.status(404).json({ message: "Query not found" });

    query.isresolve = true;
    query.res_message = res_message;
    query.res_by = staffId;
    query.resAt = new Date();

    await query.save();

    return res.status(200).json({
      message: "Query responded successfully",
      query,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.getQueriesByDate = async (req, res) => {
  try {
    let { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        message: "Please provide startDate and endDate in query parameters",
      });
    }

    startDate = new Date(startDate + "T00:00:00Z");
    endDate = new Date(endDate + "T23:59:59Z");

    // console.log("Filtering queries from", startDate, "to", endDate);

    const queries = await QueryModel.find({
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    }).select("-__v");

    res.status(200).json({
      count: queries.length,
      queries,
    });
  } catch (error) {
    console.error("Error fetching queries by date:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
