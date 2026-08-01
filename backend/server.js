import express from "express";
import axios from "axios";
import "dotenv/config";
import cookieParser from "cookie-parser";
import cors from "cors";
import mongoose from "mongoose";

// Routes
import chatRouter from "./routes/chatRoutes.js";
import usersRouter from "./routes/userRoutes.js";
//import connectDB from "./config/db.js";

// dotenv.config();

const app = express();
//connectDB();
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://mkchat-nine.vercel.app", // Make sure this is the exact URL
      "https://mkchat-nine.vercel.app/", // Sometimes trailing slash matters
    ],
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected..."))
  .catch((err) => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT || 5000;

// Chat route
app.use("/api/chat", chatRouter);
app.use("/api/users", usersRouter);

app.listen(PORT, () => {
  console.log(`Server running on  http://localhost:${PORT}`);
});
