import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    password: String,
    profile_pic: {},
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    plan: {
      type: String,
      enum: ["free", "basic", "pro"],
    },
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
