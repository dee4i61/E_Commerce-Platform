const RFQModel = require('../models/rfq.model');
const QuotationModel = require('../models/quotation.model');
const { uploadOnCloudinary } = require('../utils/cloudinary'); 
const fs = require('fs');
const emptyTempFolder = require('../utils/emptyTempFolder');

exports.addQuotation = async (req, res) => {
  try {
    const { rfqId, products, expected_shipping_date } = req.body;
    const sendquotationby = req.user._id;

    console.log("product::",products)

    const rfq = await RFQModel.findById(rfqId);
    if (!rfq) {
      return res.status(404).json({
        success: false,
        message: 'RFQ not found',
      });
    }

    const customerId = rfq.customer_id;
    const productsParsed = typeof products === 'string' ? JSON.parse(products) : products;

    let document = '';

    if (req.file) {
      try {
        const uploadResult = await uploadOnCloudinary(req.file.path);
        if (uploadResult) {
          document = uploadResult.secure_url;
        }
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (uploadErr) {

        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }

        return res.status(500).json({
          success: false,
          message: 'Failed to upload document',
        });
      }
    }

    const quotation = await QuotationModel.create({
      rfqId,
      customer_id: customerId,
      products: productsParsed,
      document,
      expected_shipping_date,
      sendquotationby,
      status: 'sentQuotation',
    });

    await RFQModel.findByIdAndUpdate(rfqId, {
      quotation: quotation._id,
      quotationSent: true,
    });

    res.status(201).json({
      success: true,
      data: quotation,
      message: `Quotation sent successfully to customer: ${customerId}`,
    });

  } catch (err) {
    console.log(err)
    res.status(400).json({
      success: false,
      message: 'Unable to add quotation',
    });
  } finally {
    emptyTempFolder();
  }
};


exports.getQuotationDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const quotation = await QuotationModel.findById(id)
      .populate({
        path: 'rfqId',
        select: 'req_id customer_id',
        populate: {
          path: 'customer_id',
          model: 'B2b',
          select: 'fullname email companyname phoneno'
        }
      })
      .populate({
        path: 'products._id',
        model: 'SubProduct',
        select: 'sku'
      })
      .populate({
        path: 'sendquotationby',
        model: 'Staff',
        select: 'name email'
      });

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: 'Quotation not found',
      });
    }

    const quotationData = quotation.toObject();
    quotationData.products = quotationData.products.map((item) => {
      const { discount, ...rest } = item;
      return rest;
    });

    res.status(200).json({
      success: true,
      data: quotationData,
    });
  } catch (error) {
    console.error('Get Quotation Details Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};


exports.getAllQuotations = async (req, res) => {
  try {
    const quotations = await QuotationModel.find()
      .populate({
        path: 'rfqId',
        select: 'req_id customer_id',
        populate: {
          path: 'customer_id',
          model: 'B2b',
          select: 'fullname email companyname phoneno'
        }
      })
      .populate({
        path: 'products._id',
        model: 'SubProduct',
        select: 'sku'
      })
      .populate({
        path: 'sendquotationby',
        model: 'Staff',
        select: 'name email'
      });

    const result = quotations.map((q) => {
      const quotation = q.toObject();

      quotation.products = quotation.products.map(p => {
        const { discount, ...rest } = p;
        return rest;
      });

      return quotation;
    });

    res.status(200).json({
      success: true,
      total: result.length,
      data: result,
    });
  } catch (error) {
    console.error('Get All Quotations Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message,
    });
  }
};


exports.updateStatusByCutomer = async (req, res) => {
  try {
    const { quotationId } = req.params;
    const { status } = req.body;

    if (!['accepted', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be accepted or cancelled.' });
    }

    if (!req.user) {
      return res.status(401).json({ message: 'You must be logged in to update status.' });
    }

    const quotation = await QuotationModel.findById(quotationId);

    if (!quotation) {
      return res.status(404).json({ message: 'Quotation not found.' });
    }

    quotation.status = status;
    await quotation.save();

    res.json({ message: `Quotation status updated to ${status}`, quotation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateQuotationStatusByStaff = async (req, res) => {
  try {
    const { quotation_id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ['shipped', 'delivered'];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const quotation = await QuotationModel.findByIdAndUpdate(
      quotation_id,
      { status },
      { new: true }
    ).select('status');

    if (!quotation) {
      return res.status(404).json({ message: 'Quotation not found' });
    }

    res.json({ message: 'Quotation status updated', quotation });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getB2bUserQuotations = async (req, res) => {
  try {
    const customerId = req.user._id;
    const { startDate, endDate, quotationId } = req.query;

    const rfqs = await RFQModel.find({ customer_id: customerId }).select('_id req_id');
    const rfqIds = rfqs.map(r => r._id);

    if (rfqIds.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No quotations found',
        quotations: []
      });
    }

    const query = {
      rfqId: { $in: rfqIds }
    };

    if (quotationId) {
      let rfqReqId = quotationId.trim();

      if (/^\d{13,}$/.test(rfqReqId)) {
        rfqReqId = `RFQ-${rfqReqId}`;
      }

      if (!/^RFQ-\d{13,}$/.test(rfqReqId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid RFQ ID format. Expected format: RFQ-<timestamp>"
        });
      }

      const matchedRFQ = await RFQModel.findOne({ req_id: rfqReqId, customer_id: customerId }).select('_id');
      if (!matchedRFQ) {
        return res.status(404).json({
          success: false,
          message: "No quotation found for this RFQ ID"
        });
      }

      query.rfqId = matchedRFQ._id;
    }

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const quotations = await QuotationModel.find(query)
      .populate('rfqId')
      .populate('products.id', 'sku')
      .populate('sendquotationby', 'fullname email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      quotations
    });

  } catch (error) {
    console.error("Error fetching quotations:", error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};



