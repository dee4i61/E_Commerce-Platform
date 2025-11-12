const RFQModel = require('../models/rfq.model');
const B2bModel = require('../models/b2b.model')


exports.addRFQ = async (req, res) => {
  try {
    const { req_id, product } = req.body;

    if (!req_id || !product || product.length === 0) {
      return res.status(400).json({
        message: "req_id and at least one product are required."
      });
    }

    const customer_id = req.user._id;

    const newRFQ = new RFQModel({
      req_id,
      customer_id,
      product,
    });

    await newRFQ.save();

    const productIds = product.map((item) => item.id);

    await B2bModel.findByIdAndUpdate(
      customer_id,
      { $addToSet: { interestProduct: { $each: productIds } } },
      { new: true }
    );

    res.status(201).json({
      message: "New RFQ created successfully.",
      rfq: newRFQ,
    });

  } catch (error) {
    console.error("Error while adding RFQ:", error);
    res.status(500).json({
      message: "Server error.",
      error: error.message
    });
  }
};

exports.getAllRFQs = async (req, res) => {
  try {
    const rfqs = await RFQModel.find({ status: 'submit' })
      .populate({
        path: "customer_id",
        model: "B2b",
        select: "fullname email phoneNo companyname",
      })
      .populate({
        path: "product.id",
        model: "SubProduct",
        select: "sku _id",
      })
      .populate({
        path: "quotation",
        model: "Quotation",
        populate: {
          path: "products.id",
          model: "SubProduct",
          select: "sku _id"
        },
        select: "products status document expected_shipping_date createdAt"
      });

    const rfqList = rfqs.map((rfq) => {
      const products = rfq.product.map((p) => ({
        product_id: p.id?._id || "",
        sku: p.id?.sku || "",
        quantity: p.quantity || 0,
      }));

      const quotationProducts = rfq.quotation?.products?.map((q) => ({
        product_id: q.id?._id || "",
        sku: q.id?.sku || "",
        quantity: q.quantity,
        ppu: q.ppu,
        discount: q.discount,
        totalAmount: q.totalAmount,
      })) || [];

      return {
        _id: rfq._id,
        req_id: rfq.req_id,
        status: rfq.status,
        quotationSent: rfq.quotationSent,
        createdAt: rfq.createdAt,
        updatedAt: rfq.updatedAt,
        customer: {
          name: `${rfq.customer_id?.fullname.firstname || ""} ${rfq.customer_id?.fullname.lastname || ""}`,
          email: rfq.customer_id?.email || "",
          phoneNo: rfq.customer_id?.phoneNo || "",
          companyname: rfq.customer_id?.companyname || "",
        },
        products,
        quotation: rfq.quotation
          ? {
            _id: rfq.quotation._id,
            status: rfq.quotation.status,
            expected_shipping_date: rfq.quotation.expected_shipping_date,
            document: rfq.quotation.document,
            createdAt: rfq.quotation.createdAt,
            products: quotationProducts,
          }
          : null,
      };
    });

    res.status(200).json({
      message: "RFQs fetched successfully",
      rfqs: rfqList,
    });
  } catch (error) {
    console.error("Get RFQs Error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

exports.b2buserAllRFQs = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Unauthorized. Please log in." });
    }

    const { startDate, endDate, rfqId } = req.query;
    const query = { customer_id: req.user._id };

    if (rfqId) {
  let validId = rfqId.trim();

  if (/^\d{13,}$/.test(validId)) {
    validId = `RFQ-${validId}`;
  }

  if (!/^RFQ-\d{13,}$/.test(validId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid RFQ ID format. Expected format: RFQ-<timestamp>",
    });
  }

  query.req_id = validId;
}


    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const rfqs = await RFQModel.find(query)
      .populate({
        path: "customer_id",
        model: "B2b",
        select: "fullname email phoneNo companyname",
      })
      .populate({
        path: "product.id",
        model: "SubProduct",
        select: "sku _id",
      })
      .populate({
        path: "quotation",
        model: "Quotation",
        populate: {
          path: "products.id",
          model: "SubProduct",
          select: "sku _id"
        },
        select: "products status document expected_shipping_date createdAt",
      });

    const enrichedRFQs = rfqs.map((rfq) => {
      const products = rfq.product.map((p) => ({
        sku: p.id?.sku || "",
        product_id: p.id?._id || "",
        quantity: p.quantity || 0,
      }));

      const quotationProducts = rfq.quotation?.products?.map((p) => ({
        product_id: p.id?._id || "",
        sku: p.id?.sku || "",
        quantity: p.quantity,
        ppu: p.ppu,
        discount: p.discount,
        totalAmount: p.totalAmount,
      })) || [];

      return {
        _id: rfq._id,
        req_id: rfq.req_id,
        status: rfq.status,
        createdAt: rfq.createdAt,
        updatedAt: rfq.updatedAt,
        customer: {
          name: `${rfq.customer_id?.fullname.firstname || ""} ${rfq.customer_id?.fullname.lastname || ""}`,
          email: rfq.customer_id?.email || "",
          phoneNo: rfq.customer_id?.phoneNo || "",
          companyname: rfq.customer_id?.companyname || "",
        },
        products,
        quotation: rfq.quotation
          ? {
              _id: rfq.quotation._id,
              status: rfq.quotation.status,
              expected_shipping_date: rfq.quotation.expected_shipping_date,
              document: rfq.quotation.document,
              createdAt: rfq.quotation.createdAt,
              products: quotationProducts,
            }
          : null,
      };
    });

    res.status(200).json({
      message: rfqId ? "RFQ details fetched successfully" : "Your RFQs fetched successfully",
      rfqs: enrichedRFQs,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

exports.submitAllPendingRFQs = async (req, res) => {
  try {
    const customer_id = req.user._id;

    const pendingRFQs = await RFQModel.find({
      customer_id,
      status: "pending"
    });

    if (!pendingRFQs.length) {
      return res.status(400).json({
        message: "No pending RFQs found for submission"
      });
    }

    const rfqIdsToUpdate = pendingRFQs.map((rfq) => rfq._id);

    const updated = await RFQModel.updateMany(
      { _id: { $in: rfqIdsToUpdate } },
      { $set: { status: "submit" } }
    );

    res.status(200).json({
      message: `${updated.modifiedCount} RFQ submitted successfully.`,
      submittedRFQIds: rfqIdsToUpdate
    });

  } catch (error) {
    console.error("Error submitting RFQs:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};


