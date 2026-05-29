const mongoose = require("mongoose");

const storeSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  storeName: {
    type: String,
    required: true,
    unique: true,
  },
  storeInfo: {
    type: String,
    required: true,
  },
  storeAdress: {
    type: String,
    required: true,
  },
  storeCategory: {
    type: String,
    required: true,
  },
  website: {
    type: String,
    default: null,
  },
  storeProfile: {
    type: String,
    required: true,
    unique: true,
  },
  storeBanner: {
    type: String,
    required: true,
    unique: true,
  },
  storeProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  status: {
    type: String,
    enum: ["accepted", "denyed", "check"],
    default: "check",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: false,
  },
});

module.exports = mongoose.model("Store", storeSchema);
