 import jwt from 'jsonwebtoken'
 const onlyAdmin = (req, res, next) => {
  const {token}=req.cookies
  const decode=jwt.verify(token,process.env.JWT_SECRET)

  
  if (!decode.isAdmin) {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
};
export default onlyAdmin