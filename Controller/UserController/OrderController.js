import CartModel from "../../Models/CartSchema.js";
import OrderModel from "../../Models/OrderSchema.js";

// 🧾 Place Order
export const placeOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { products, totalAmount } = req.body;

    if (!products || products.length === 0) {
      return res.status(400).json({ message: "Cart is empty!" });
    }

    const order = new OrderModel({
      userId,
      products,
      totalAmount,
      paymentStatus: "paid",
    });

    await order.save();

    // Clear cart
    await CartModel.findOneAndUpdate({ userId }, { $set: { products: [] } });

    res.status(201).json({ success: true, data: order });
  } catch (err) {
    console.error("Error placing order:", err.message);
    res.status(500).json({ message: "Order failed", error: err.message });
  }
};

// 📦 Get User Orders
export const  getUserOrders = async (req, res) => {
  try {
    const userId = req.user._id;

    const orders = await OrderModel.find({ userId })
      .populate("products.productId")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
