const { Schema, model } = require("mongoose");

const userSchema = new Schema({
  first_name: { type: String, required: true },
  last_name: { type: String, required: true },
  username: { type: String, unique: true, sparse: true },
  phone: { type: String, unique: true, sparse: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["admin", "student"], default: "student" },
  is_active: { type: Boolean, default: true },
}, { timestamps: true });

const User = model("User", userSchema);
module.exports = { User };
