import express from "express";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "../Baby-Server/config/conncet.js";
import UserRouter from "./Router/userRouter/userRouter.js";
import adminRouter from "./Router/AdminRouter/AdminRouter.js";
import cors from 'cors'

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

connectDB();


app.use(express.json());
app.use(cookieParser());
app.use(cors({
  origin:"http://localhost:5173",
  credentials:true,
}))

app.get("/", (req, res) => {
  res.send("Server is working!");
});

app.use("/api/users", UserRouter);
app.use("/api/admin",adminRouter)

app.listen(port, () => {
  console.log(' Server running on');
});
