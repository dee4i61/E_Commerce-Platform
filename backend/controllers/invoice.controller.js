const InvoiceModel = require('../models/invoice.model');

exports.createInvoice = async (req, res) => {
  try {

    const userRole = req.user.role;

    if (!['admin','superadmin', 'employee'].includes(userRole)) {
      return res.status(403).json({ error: "Only admin or staff can add." });
    }

    const {
      product,
      amount,
      customer_name,
      customer_billing_address,
      customer_gst,
      customer_email,
      customer_phone,
      paymentStatus,
      paymentinfo
    } = req.body;

    if (!product || !Array.isArray(product) || product.length === 0) {
      return res.status(400).json({ message: 'At least one product is required' });
    }

    if (!amount || amount.shippingCost === undefined || amount.tax === undefined) {
      return res.status(400).json({ message: 'Amount fields shippingCost and tax are required' });
    }

    if (!customer_name || !customer_billing_address || !customer_email || !customer_phone) {
      return res.status(400).json({ message: 'Customer details are required' });
    }

    if (!paymentinfo || !paymentinfo.mode || !paymentinfo.paymentdate) {
      return res.status(400).json({ message: 'Payment information is required' });
    }

    let totalItemAmount = 0;

    const updatedProducts = product.map(item => {
      const { quantity, ppu, discount } = item;

      const rawTotal = quantity * ppu;
      const discountedTotal = rawTotal - (rawTotal * discount) / 100;

      totalItemAmount += discountedTotal;

      return {
        product_id: item.product_id,
        quantity,
        ppu,
        discount,
        totalPrice: discountedTotal
      };
    });

    const invoiceDiscount = amount.discount || 0;

    const payableAmount =
      totalItemAmount + amount.shippingCost + amount.tax - invoiceDiscount;

    const invoice = new InvoiceModel({
      product: updatedProducts,
      amount: {
        totalItemAmount,
        shippingCost: amount.shippingCost,
        tax: amount.tax,
        discount: invoiceDiscount,
        payableAmount
      },
      customer_name,
      customer_billing_address,
      customer_gst,
      customer_email,
      customer_phone,
      paymentStatus,
      paymentinfo
    });

    await invoice.save();

    res.status(201).json({
      message: 'Invoice created successfully.',
      invoice
    });
  } catch (err) {
    console.error('Create Invoice Error:', err);
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
};

exports.getAllInvoices = async (req, res) => {
  try {
    const invoices = await InvoiceModel.find()
      .populate("product.product_id", "sku") 
      .sort({ createdAt: -1 });

    res.status(200).json({ invoices });
  } catch (err) {
    console.error("Error fetching invoices:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const invoice = await InvoiceModel.findById(id).populate('product.product_id', 'sku');

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.status(200).json({ invoice });
  } catch (err) {
    console.error('Error fetching invoice:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};