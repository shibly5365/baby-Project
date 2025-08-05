// controllers/authController.js

import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import User from "../../Models/UserSchema.js";

// Helper: Create JWT token
const makeToken = (userId,isAdmin) => {
  return jwt.sign({ id: userId ,isAdmin}, process.env.JWT_SECRET, { expiresIn: "1d" });
};

//  Register User
export const registerUser = async (req, res) => {
  const { name, email, password, isAdmin, isActive, cart } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      isAdmin: isAdmin || false,
      isActive: isActive !== false, 
      cart: cart || [],
    });

    res.status(201).json({
      message: "User registered successfully",
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        isAdmin: newUser.isAdmin,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

//  Login User
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: "Admin has blocked you" });
    }

    const token = makeToken(user._id,user.isAdmin);

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "Lax",
    });

    res.status(200).json({
      message: "Login successful",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Logout User
export const logoutUser = (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ message: "Logged out" });
};
