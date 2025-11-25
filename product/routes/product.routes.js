const express= require('express')
const Product= require('../models/product.model')
const router= express.Router();

router.get('/',async (req, res)=>{
    const products=await Product.find();
    res.json(products)
})

router.get('/:id', async(req,res)=>{
    const product=await Product.findById(req.params.id)
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
})

router.post("/", async (req, res) => {
  const { name, price, stock } = req.body;
  const product = new Product({ name, price, stock });
  await product.save();
  res.status(201).json(product);
});

// Reduce stock
router.put("/:id/stock", async (req, res) => {
  const { reduce_by } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });

  if (product.stock < reduce_by)
    return res.status(400).json({ message: "Not enough stock" });

  product.stock -= reduce_by;
  await product.save();
  res.json(product);
});



module.exports = router;    