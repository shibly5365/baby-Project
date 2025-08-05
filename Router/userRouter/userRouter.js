import express from "express";
import {
  loginUser,
  logoutUser,
  registerUser,
} from "../../Controller/UserController/UserController.js";
import {
  getProductByCategory,
  showProduct,
  showProductDetails,
} from "../../Controller/UserController/ProductController.js";

import {
  addTocart,
  getCart,
  RemoveFromCart,
} from "../../Controller/UserController/addToCartController.js";
import protect from "../../Middleware/authMiddleware.js";
import {
  placeOrder,
  getUserOrders,
} from "../../Controller/UserController/OrderController.js";
import { me } from "../../Controller/Public/me.js";

const UserRouter = express.Router();

UserRouter.post("/register", registerUser);
UserRouter.post("/login", loginUser);
UserRouter.post("/logout", logoutUser);

UserRouter.get("/getAllProducts", showProduct);
UserRouter.get("/getProductsBy/:id", showProductDetails);
UserRouter.get("/category/:category", getProductByCategory);

UserRouter.post("/addTocart", protect, addTocart);
UserRouter.delete("/removeFromCart", protect, RemoveFromCart);
UserRouter.get("/getToCart", protect, getCart);

UserRouter.post("/order", protect, placeOrder);        // Place order
UserRouter.get("/orders", protect, getUserOrders);     // Get user orders ✅ (FIXED)
UserRouter.get("/me", protect, me);

export default UserRouter;
