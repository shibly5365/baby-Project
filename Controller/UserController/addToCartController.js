import { json } from "express";
import CartModel from "../../Models/CartSchema.js";

export const addTocart = async (req, res) => {
  const { productId, quantity } = req.body;

  try {
    const userId = req.user._id;

    let cart = await CartModel.findOne({ userId });

    if (!cart) {
      cart = new CartModel({ userId, products: [] });
    }

    const item = cart.products.find(
      (p) => p.productId && p.productId.toString() === productId
    );

    if (item) {
      item.quantity += quantity;
    } else {
      cart.products.push({ productId, quantity });
    }

    await cart.save();

    const populatedCart = await CartModel.findOne({ userId }).populate(
      "products.productId"
    );

    res.status(200).json({ msg: "Added to cart", populatedCart });
  } catch (error) {
    console.error("Add to cart error:", error.message);
    res.status(500).json({ msg: "Something went wrong", error: error.message });
  }
};

export const RemoveFromCart = async (req, res) => {
  const { productId } = req.body;
  const userId = req.user._id;

  try {
    const cart = await CartModel.findOne({ userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    // Make sure to return from filter
    cart.products = cart.products.filter(
      (item) => item.productId.toString() !== productId
    );

    await cart.save();

    const updatedCart = await CartModel.findOne({ userId }).populate(
      "products.productId"
    );

    res.json({ msg: "Item removed from cart", updatedCart });
  } catch (error) {
    console.error("Remove from cart error:", error.message);
    res.status(500).json({ msg: "Something went wrong", error: error.message });
  }
};



export const getCart = async (req, res) => {
  try {
    const userId = req.user._id;

    // console.log("user id", userId);

    const cart = await CartModel.findOne({ userId }).populate(
      "products.productId"
    );

    // console.log("cart", cart);

    if (!cart || cart.products.length === 0) {
      return res.status(200).json({ cart: [], msg: "Cart is empty" });
    }

    const formattedCart = cart.products.map((item) => {
      const product = item.productId;
      // console.log("ss", product);
      return {
        id: product?.id,
        _id:product?._id,
        name: product?.name,
        price: product?.price,
        img: product?.img,
        quantity: item.quantity,
      };
    });

    res
      .status(200)
      .json({ cart: formattedCart, msg: "Cart fetched successfully" });
  } catch (err) {
    console.error("Get Cart Error:", err.message);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
};
