const mongoose = require("mongoose");

const WishlistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "B2c",
      required: true,
    },

    collections: [
      {
        name: {
          type: String,
        },
        products: [
          {
            product_id: {
              type: mongoose.Schema.Types.ObjectId,
              ref: "SubProduct",
            },
          },
        ],
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Wishlist", WishlistSchema);
