const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  products: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
      },
      price: {
        type: Number,
        required: true,
      },
      productName: String,
    },
  ],
  totalPrice: Number,
  status: {
    type: String,
    enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
    default: "pending",
  },
  shippingAddress: {
    street: String,
    city: String,
    postCode: String,
    phone: String,
  },
  paymentMethod: {
    type: String,
    enum: ["cash", "card"],
    default: "cash",
  },
  notes: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

orderSchema.pre("save", async function (next) {
  if (this.isModified("products") || this.isNew) {
    let total = 0;

    for (const item of this.products) {
      if (!item.price || !item.productName) {
        const product = await mongoose.model("Product").findById(item.product);
        if (product) {
          item.price = item.price || product.price;
          item.productName = item.productName || product.name;
        }
      }
      total += item.price * item.quantity;
    }

    this.totalPrice = total;
  }

  if (!this.shippingAddress.street || !this.shippingAddress.phone) {
    try {
      const user = await mongoose.model("User").findById(this.user);
      if (user) {
        this.shippingAddress = {
          street: this.shippingAddress.street || user.address?.street || "",
          city: this.shippingAddress.city || user.address?.city || "",
          postCode:
            this.shippingAddress.postCode || user.address?.postCode || "",
          phone: this.shippingAddress.phone || user.phone,
        };
      }
    } catch (error) {
      console.log("Error fetching user address:", error.message);
    }
  }

  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Order", orderSchema);
