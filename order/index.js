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

app.listen(5002, () => console.log("✅ Order Service running on port 5002"));
