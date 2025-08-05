import User from "../../Models/UserSchema.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ProductModel from "../../Models/ProductSchema.js";
import OrderModel from "../../Models/OrderSchema.js";
import { json } from "express";

// ---------------- Admin Login ----------------
export const AdminLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    // console.log("user is", user);

    if (!user || !user.isAdmin) {
      return res.status(403).json({ msg: "Not authorized as admin" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ msg: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "Lax",
    });
    res.status(200).json({
      msg: "Admin login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("[AdminLogin] error", error);
    res.status(500).json({ msg: "Server error" });
  }
};

// ---------------- Dashboard ----------------
export const getDashboard = async (req, res) => {
  try {
    // Get all necessary data in parallel
    const [totalUsers, totalProducts, orders, products, users] =
      await Promise.all([
        User.countDocuments(),
        ProductModel.countDocuments(),
        OrderModel.find(),
        ProductModel.find(),
        User.find(),
      ]);

    // Log to verify if orders are being fetched
    // console.log("📦 Orders count:", orders.length);
    // console.log("💰 Orders list:", orders.map(o => o.totalAmount));

    // Total orders
    const totalOrders = orders.length;

    // Total revenue calculation
    const totalRevenue = Math.round(
      orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
    );

    // Category-wise product count
    const categoryData = products.reduce((acc, product) => {
      const category = product.category || "Unknown";
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    // Active vs Blocked user count
    const userStatus = users.reduce(
      (acc, user) => {
        if (user.isActive) acc.Active++;
        else acc.Blocked++;
        return acc;
      },
      { Active: 0, Blocked: 0 }
    );

    // Send final dashboard data
    res.status(200).json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue,
      categoryData,
      userStatus,
    });
  } catch (err) {
    console.error("[Dashboard error]", err);
    res.status(500).json({ message: "Failed to fetch dashboard data" });
  }
};

// ---------------- User Management ----------------
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json(users);
  } catch (error) {
    console.error("[getAllUsers] error", error);
    res.status(500).json({ msg: "Failed to fetch users" });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      msg: `User has been ${user.isActive ? "unblocked" : "blocked"}`,
    });
  } catch (error) {
    console.error("[toggleUserStatus] error", error);
    res.status(500).json({ msg: "Server error" });
  }
};

// ---------------- Product Management ----------------
export const getAllProducts = async (req, res) => {
  try {
    const products = await ProductModel.find();
    res.status(200).json(products);
  } catch (error) {
    console.error("[getAllProducts] error", error);
    res.status(500).json({ msg: "Failed to fetch products" });
  }
};






export const addProducts = async (req, res) => {
  try {
    const { name, price, category, brand, description, productId } = req.body;
    const image = req.file?.path;

    if (!image) {
      return res.status(400).json({ msg: "Product image is required" });
    }
    if (!name || !price || !category || !brand) {
      return res.status(400).json({ msg: "Please provide all required fields" });
    }

    const newProduct = new Product({
      productId, // optional: add if you use this field
      name,
      price,
      category,
      brand,
      description,
      img: image, // Cloudinary URL from multer-storage-cloudinary
    });

    await newProduct.save();

    res.status(201).json({ success: true, product: newProduct });
  } catch (err) {
    console.error("Add product error:", err);
    res.status(500).json({ msg: err.message });
  }
};



export const updateProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = {
      ...req.body,
    };
    if (req.file) {
      updates.img = req.file.path;
    }
    const updatedProduct = await ProductModel.findByIdAndUpdate(id, updates, {
      new: true,
    });
    console.log("updatepro", updateProducts);

    if (!updatedProduct) {
      return res.status(404).json({ msg: "Product not found" });
    }
    res.json(updatedProduct);
  } catch (err) {
    console.error("[updateProduct] error:", err);
    res.status(500).json({ msg: "Failed to update product" });
  }
};

export const deleteProducts = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await ProductModel.findByIdAndDelete(id);

    if (!deleted) return res.status(404).json({ msg: "Product not found" });

    res.status(200).json({ msg: "Product deleted successfully" });
  } catch (error) {
    console.error("[deleteProducts] error", error);
    res.status(500).json({ msg: "Failed to delete product" });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await OrderModel.find()
      .populate("userId", "name email")
      .populate("products.productId", "name price img");

    res.status(200).json(orders);
  } catch (err) {
    console.error("❌ Error getting all orders:", err);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
