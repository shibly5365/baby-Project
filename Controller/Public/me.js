import User from "../../Models/UserSchema.js";

export const me = async (req, res) => {
  try {
    const { id, isAdmin } = req.user;
    if (isAdmin) {
      const adminData = await User.findById(id);
      if (!adminData) {
        return res.status(404).json({ msg: "Admin not found " });
      }
      return res.status(200).json({ adminData });
    }

    const userData = await User.findById(id);
    if (!userData) {
      return res.status(404).json({ msg: "user not found" });
    }
    return res.status(200).json({ userData });
  } catch (err) {
    console.log("error in me controller :", err);
    return res.status(500).json({ msg: "server is error" });
  }
};
