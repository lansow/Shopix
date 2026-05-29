const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  avatar: {
    type: String,
    default: null,
  },
  address: {
    street: String,
    city: String,
    postCode: String,
  },
  password: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
  stores: [{ type: mongoose.Schema.Types.ObjectId, ref: "Store" }],
  VerificationCode: String,
  role: {
    type: String,
    enum: ["admin", "seller", "user"],
    default: "user",
  },
});

module.exports = mongoose.model("User", userSchema);
