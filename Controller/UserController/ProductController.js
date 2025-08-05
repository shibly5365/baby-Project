import ProductModel from "../../Models/ProductSchema.js";

// all product show
export const showProduct = async (req, res) => {
  try {
    const products = await ProductModel.find({});
    res.json(products);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};

//all product show by id
export const showProductDetails = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product is not found" });
    res.json(product);
  } catch (erro) {
    console.log(erro);
    res.status(500).json({ message: "Server error" });
  }
};

//all product show by Category

export const getProductByCategory = async (req, res) => {
  try {
    const category = req.params.category;
    const products = await ProductModel.find({
      category: { $regex: category, $options: "i" },
    });
    if (products.length === 0) {
      return res.status(404).json({ message: "No Products found is category" });
    }
    res.status(200).json(products);
  } catch (error) {
    console.log("[getProductByCategory].error", error);
    res.status(500).json({ message: "Server error" });
  }
};
