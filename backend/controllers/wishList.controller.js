const WishlistModel = require("../models/wishList.model");

exports.likeProduct = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, collectionName } = req.body;

    const targetCollection = collectionName?.trim() || "Liked";

    let wishlist = await WishlistModel.findOne({ user: userId });

    if (!wishlist) {
      wishlist = new WishlistModel({ user: userId, collections: [] });
    }

    let collectionIndex = wishlist.collections.findIndex(
      (col) => col.name === targetCollection
    );

    if (collectionIndex === -1) {
     
      const newCollection = {
        name: targetCollection,
        products: [],
      };

      if (productId) {
        newCollection.products.push({ product_id: productId });
      }

      wishlist.collections.push(newCollection);
    } else {
      const collection = wishlist.collections[collectionIndex];

      if (productId) {
        const alreadyExists = collection.products.some(
          (p) => p.product_id.toString() === productId
        );

        if (alreadyExists) {
          return res
            .status(400)
            .json({ message: "Product already in this collection" });
        }

        collection.products.push({ product_id: productId });
        wishlist.collections[collectionIndex] = collection;
      } else {
        return res.status(400).json({ message: "Collection already exists" });
      }
    }

    await wishlist.save();

    return res.status(200).json({
      message: productId
        ? "Product liked and added to wishlist"
        : "Collection created successfully",
      wishlist,
    });
  } catch (error) {
    console.error("Like error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.unlikeProduct = async (req, res) => {
  try {
    const userId = req.user._id;
    const { productId, collectionName } = req.body;

    let query = { user: userId };
    let update;

    if (collectionName) {
      update = {
        $pull: { "collections.$[col].products": { product_id: productId } },
      };
    } else {
      update = {
        $pull: { "collections.$[].products": { product_id: productId } },
      };
    }

    const options = {
      arrayFilters: collectionName ? [{ "col.name": collectionName }] : [],
      new: true,
    };

    const wishlist = await WishlistModel.findOneAndUpdate(query, update, options);

    if (!wishlist) {
      return res.status(404).json({ message: "Wishlist not found" });
    }

    return res.status(200).json({
      message: collectionName
        ? `Product removed from "${collectionName}" collection`
        : "Product removed from all collections",
      wishlist,
    });
  } catch (error) {
    console.error("Unlike error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.getMyWishlist = async (req, res) => {
  try {
    const userId = req.user._id;

    const wishlist = await WishlistModel.findOne({ user: userId }).populate({
      path: "collections.products.product_id",
      model: "SubProduct",
    });

    if (!wishlist) {
      return res.status(404).json({ message: "No wishlist found" });
    }

    res.status(200).json({ wishlist });
  } catch (error) {
    console.error("Get wishlist error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

exports.deleteCollection = async (req, res) => {
  try {
    const userId = req.user._id;
    const { collectionName } = req.body;

    if (!collectionName) {
      return res.status(400).json({ message: "Collection Name is required" });
    }

    const wishList = await WishlistModel.findOne({ user: userId });

    if (!wishList) {
      return res.status(404).json({ message: "WishList Not Found" });
    }

    const before = wishList.collections.length;

    wishList.collections = wishList.collections.filter(
      (col) => col.name !== collectionName
    );

    if (wishList.collections.length === before) {
      return res.status(404).json({ message: "Collection Not Found" });
    }

    await wishList.save();

    return res.status(200).json({
      message: `Collection '${collectionName}' deleted successfully`,
      collections: wishList.collections,
    });
  } catch (error) {
    console.error("Delete collection error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};
