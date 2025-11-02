import mongoose, { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, requred: true },
    role: {
      type: String,
      default: "user",
      enum: ["user", "moderator", "admin"],
    },
    skills: [String],
  },
  { timestamps: true }
);

const User = model("User", userSchema);

export default User;
