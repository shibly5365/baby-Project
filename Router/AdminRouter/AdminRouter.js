import protect from "../../Middleware/authMiddleware.js";
import onlyAdmin from "../../Middleware/AdminMiddleware.js";
import express from "express";
import upload from "../../Middleware/Cloundnery.js";
import {
  addProducts,
  AdminLogin,
  deleteProducts,
  getAllOrders,
  getAllUsers,
  getDashboard,
  toggleUserStatus,
  updateProducts,
} from "../../Controller/Admin/AdminController.js";

const adminRouter = express.Router();

adminRouter.post("/adminlogin", AdminLogin);
adminRouter.get("/adminDashboard"  , protect, onlyAdmin, getDashboard);
adminRouter.get("/adminUsers", protect, onlyAdmin, getAllUsers);
adminRouter.patch("/userStatus/:id", protect, onlyAdmin, toggleUserStatus);
adminRouter.post(
  "/AddProducts",
 upload.single("img"),
  addProducts
);
adminRouter.put(
  "/EditProducts/:id",
  protect,
  onlyAdmin,
   upload.single("image"),
  updateProducts
);
adminRouter.delete("/deleteProducts/:id", protect, onlyAdmin, deleteProducts);
adminRouter.get("/getAllorder",protect ,onlyAdmin, getAllOrders)

export default adminRouter;
