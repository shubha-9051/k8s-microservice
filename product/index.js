const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const productRoutes = require("./routes/product.routes");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

// Routes
app.use("/products", productRoutes);
//app.use('/',productRoutes)
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(` Product Service running on port ${PORT}`));
