const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const orderRoutes = require("./routes/order.routes");

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected (Order Service)"))
  .catch((err) => console.log(err));

// Routes
app.use("/orders", orderRoutes);

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => console.log(`✅ Order Service running on port ${PORT}`));
