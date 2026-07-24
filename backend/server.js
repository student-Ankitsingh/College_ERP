const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");

const app = express();

// DATABASE CONNECTION
connectDB();

// MIDDLEWARE
// CORS CONFIG
app.use(
  cors({
    origin: [
      "https://college-erp-mu-ashen.vercel.app",
      "http://localhost:5173",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);
app.use(express.json());

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);

// SERVER
app.listen(5000, () => {
  console.log("Server Running On Port 5000");
});
