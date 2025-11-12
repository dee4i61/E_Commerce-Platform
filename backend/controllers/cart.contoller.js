const CartModel = require("../models/cart.model");

exports.addToCart = async (req, res) => {
  const customer_id = req.user._id;
  console.log("req.body", req.body);
  const { product_id, product_quantity } = req.body;

  if (!product_id || !product_quantity) {
    return res
      .status(400)
      .json({ message: "Product ID and quantity are required" });
  }

  try {
    let cart = await CartModel.findOne({ customer_id });

    if (!cart) {
      cart = new CartModel({
        customer_id,
        product: [{ product_id, product_quantity }],
      });
    } else {
      const existingProduct = cart.product.find(
        (item) => item.product_id.toString() === product_id
      );

      if (existingProduct) {
        existingProduct.product_quantity += product_quantity;
      } else {
        cart.product.push({ product_id, product_quantity });
      }
    }

    await cart.save();

    res.status(200).json({
      message: "Product added to cart successfully",
      cart,
    });
  } catch (error) {
    console.error("Add to Cart Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getCart = async (req, res) => {
  try {
    const cart = await CartModel.findOne({
      customer_id: req.user._id,
    }).populate({
      path: "product.product_id",
      match: { isActive: true },
    });

    if (cart) {
      cart.product = cart.product.filter((p) => p.product_id !== null);
    }

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const formattedCart = cart.product.map((item) => {
      const product = item.product_id;

      const sku = product?.sku || "N/A";
      const saleingPrice = product?.saleingPrice || 0;
      const mrp = product?.mrp || 0;
      const discount = product?.discount || 0;

      const imageUrl =
        product?.image &&
        Array.isArray(product.image) &&
        product.image.length > 0
          ? product.image[0].url
          : null;

      return {
        _id: item._id,
        product_id: product?._id || null,
        product_quantity: item.product_quantity,
        productDetails: {
          sku,
          saleingPrice,
          mrp,
          discount,
          image: imageUrl,
        },
      };
    });

    return res.status(200).json({ cart: formattedCart });
  } catch (error) {
    console.error("Get Cart Error:", error);
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
};

exports.removeFromCart = async (req, res) => {
  try {
    const customerId = req.user._id;
    const { productId } = req.params;

    const cart = await CartModel.findOne({ customer_id: customerId }).populate(
      "product.product_id"
    );
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const originalLength = cart.product.length;
    cart.product = cart.product.filter(
      (item) => item.product_id && item.product_id._id.toString() !== productId
    );
    if (cart.product.length === originalLength) {
      return res.status(400).json({ message: "Product not found in cart" });
    }

    await cart.save();

    // Fetch updated cart and filter out null product references before formatting
    const updatedCart = await CartModel.findOne({
      customer_id: customerId,
    }).populate("product.product_id");

    const formattedCart = updatedCart.product
      .filter((item) => item.product_id) // filter out null product references
      .map((item) => {
        const product = item.product_id;
        return {
          _id: item._id,
          product_id: product._id,
          product_quantity: item.product_quantity,
          productDetails: {
            subtitle: product.subtitle,
            saleingPrice: product.saleingPrice,
            image: product.image?.[0]?.url || null,
          },
        };
      });

    res.status(200).json({ cart: formattedCart });
  } catch (error) {
    console.error("Remove From Cart Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const customerId = req.user._id;

    const cart = await CartModel.findOne({ customer_id: customerId });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Clear the product array
    cart.product = [];
    await cart.save();

    res.status(200).json({ message: "Cart cleared successfully", cart: [] });
  } catch (error) {
    console.error("Clear Cart Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateProductQuantity = async (req, res) => {
  try {
    const { product_id, action } = req.body;
    const customer_id = req.user._id;

    if (!product_id || !["increment", "decrement"].includes(action)) {
      return res.status(400).json({ message: "Invalid request" });
    }

    const cart = await CartModel.findOne({ customer_id });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const productIndex = cart.product.findIndex(
      (p) => p.product_id.toString() === product_id
    );

    if (productIndex === -1) {
      return res.status(404).json({ message: "Product not found in cart" });
    }

    if (action === "increment") {
      cart.product[productIndex].product_quantity += 1;
    } else if (action === "decrement") {
      if (cart.product[productIndex].product_quantity > 1) {
        cart.product[productIndex].product_quantity -= 1;
      } else {
        cart.product.splice(productIndex, 1);
      }
    }

    await cart.save();

    res.status(200).json({ message: "Cart updated successfully", cart });
  } catch (error) {
    console.error("Update Cart Error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
