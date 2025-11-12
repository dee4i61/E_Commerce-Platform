const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "B2c",
      required: [true, "User ID is required"],
    },

    shippingCharge: {
      type: Number,
      default: 0,
    },

    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "SubProduct",
          required: [true, "Product ID is required"],
        },
        quantity: {
          type: Number,
          required: [true, "Quantity is required"],
          min: [1, "Quantity must be at least 1"],
        },
        pricePerUnit: {
          type: Number,
          required: [true, "Price per unit is required"],
          min: [0, "Price per unit must be >= 0"],
        },
        totalPrice: {
          type: Number,
          required: [true, "Total price is required"],
          min: [0, "Total price must be >= 0"],
        },
      },
    ],

    shippingAddress: {
      name: { type: String, required: [true, "Shipping name is required"] },
      phone: {
        type: String,
        required: [true, "Shipping phone is required"],
      },
      email: {
        type: String,
        required: [true, "Shipping email is required"],
      },
      addressLine1: {
        type: String,
        required: [true, "Shipping address is required"],
      },
      pincode: {
        type: String,
        required: [true, "Shipping pincode is required"],
        match: [/^\d{6}$/, "Invalid pincode"],
      },
      city: { type: String, required: [true, "Shipping city is required"] },
      state: { type: String, required: [true, "Shipping state is required"] },
      country: {
        type: String,
        required: [true, "Shipping country is required"],
      },
    },

    billingAddress: {
      name: { type: String, required: [true, "Billing name is required"] },
      phone: {
        type: String,
        required: [true, "Billing phone is required"],
      },
      email: {
        type: String,
        required: [true, "Billing email is required"],
      },
      addressLine1: {
        type: String,
        required: [true, "Billing address is required"],
      },
      pincode: {
        type: String,
        required: [true, "Billing pincode is required"],
        match: [/^\d{6}$/, "Invalid pincode"],
      },
      city: { type: String, required: [true, "Billing city is required"] },
      state: { type: String, required: [true, "Billing state is required"] },
      country: {
        type: String,
        required: [true, "Billing country is required"],
      },
    },

    coupons: {
      code: { type: String },
      discountType: {
        type: String,
        enum: ["flat", "percentage", "product"],
      },
      discountValue: {
        type: Number,
        min: [0, "Discount value must be >= 0"],
      },
      giftProduct: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "SubProduct",
      },
      minPurchaseAmount: {
        type: Number,
        min: [0, "Minimum purchase amount must be >= 0"],
      },
    },

    discountAmount: {
      type: Number,
      default: 0,
      min: [0, "Discount amount must be >= 0"],
    },

    shippingCharge: {
      type: Number,
      default: 0,
      min: [0, "Shipping charge must be >= 0"],
    },

    totalAmount: {
      type: Number,
      required: [true, "Total amount is required"],
      min: [0, "Total amount must be >= 0"],
    },

    payableAmount: {
      type: Number,
      required: [true, "Payable amount is required"],
      min: [0, "Payable amount must be >= 0"],
    },

    paymentInfo: {
      paymentId: {
        type: String,
        required: [true, "Payment ID is required"],
      },
      method: {
        type: String,
        enum: ["COD", "ONLINE"],
        required: [true, "Payment method is required"],
      },
      status: {
        type: String,
        enum: ["pending", "success", "failed"],
        default: "pending",
      },
      paidAt: {
        type: Date,
      },
    },

    orderStatus: {
      type: String,
      enum: [
        "Pending",
        "Packed",
        "Shipped",
        "OutForDelivery",
        "Delivered",
        "Cancelled",
        "Return Requested",
        "Exchange Requested",
        "Returned",
        "Exchange",
        "reject",
      ],
      default: "Pending",
    },

    statusHistory: [
      {
        status: {
          type: String,
          enum: [
            "Pending",
            "Packed",
            "Shipped",
            "OutForDelivery",
            "Delivered",
            "Cancelled",
            "Return Requested",
            "Exchange Requested",
            "Returned",
            "Exchange",
            "reject"
          ],
          required: true,
        },
        userType: {
          type: String,
          required: true,
          enum: ["Staff", "B2c"],
        },
        updatedBy: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          refPath: "statusHistory.userType",
        },
        updatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    isCancelled: {
      type: Boolean,
      default: false,
    },

    cancelledBy: {
      type: String,
      enum: ["customer", "admin", null],
      default: null,
    },

    isRefunded: {
      type: Boolean,
      default: false,
    },

    refundDetails: {
      date: { type: Date },
      amount: {
        type: Number,
        min: [0, "Refund amount must be >= 0"],
      },
      refundStatus: {
        type: String,
        enum: ["Pending", "Refunded"],
      },
      method: {
        type: String,
        enum: ["Account", "UPI"],
      },
      refundTo: { type: String },
    },

    returns: {
      reason: { type: String },
      status: {
        type: String,
        enum: ["requested", "approved", "picked_up", "refunded", "reject"],
      },
      pickupDate: { type: Date },
    },

    exchanges: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "SubProduct",
          required: true,
        },
        reason: { type: String },

        status: {
          type: String,
          enum: [
            "requested", // Customer requested exchange
            "approved", // Admin/staff approved
            "picked_up", // Item picked from customer
            "shipped", // New item shipped to customer
            "outForDelivery", // On the way
            "delivered", // Delivered to customer
          ],
          default: "requested",
        },

        pickupDate: { type: Date }, // Optional field if scheduled
        pickedUpDate: { type: Date }, // When item actually picked
        exchangeShippedDate: { type: Date }, // When new item was shipped
        exchangeDeliveredDate: { type: Date }, // Final delivery timestamp
      },
    ],

    supportTickets: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Query",
      },
    ],

    estimatedDelivery: { type: Date },
    deliveredAt: { type: Date },

    invoice: {
      invoiceId: { type: String },
      invoiceUrl: { type: String },
    },

    isGift: {
      type: Boolean,
      default: false,
    },
    giftMessage: { type: String },
    blueDart: {
      status: {
        type: String,
        enum: [
          "Delivered",
          "In Transit",
          "Out for Delivery",
          "Undelivered",
          "Returned to Origin",
          "Not Picked",
          "Pickup Scheduled",
          "Pickup Completed",
          "Manifested",
          "Scanned at Hub",
          "Booked",
          "Arrived at Origin",
          "Departed Origin",
          "Re-attempt Scheduled",
        ],
      },
      awbNumber: {
        type: String,
      },
      DestinationArea: {
        type: String,
      },
      DestinationLocation: {
        type: String,
      },
      ClusterCode: {
        type: String,
      },
      TokenNumber: {
        type: String,
      },
      ReferenceNo: {
        type: String,
      },
    },
    dimensions: {
      length: {
        type: Number,
      },
      breadth: {
        type: Number,
      },
      height: {
        type: Number,
      },
      actualWeight: {
        type: Number,
      },
    },
    bookingDate: {
      type: Date,
    },
    cancelReason: {
      type: String,
      enum: [
        "Ordered by mistake",
        "Found cheaper elsewhere",
        "Delivery taking too long",
        "Item no longer needed",
        "Wrong item ordered",
        "Other",
        null, // allow null if not cancelled
      ],
      default: null,
    },
    customCancelReason: {
      type: String,
      default: null, // only required if cancelReason = "Other"
    },

  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model("Order", orderSchema);
module.exports = Order;
