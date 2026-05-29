const express = require("express");
const app = express();
const {
  authenticate, // بررسی ورود کاربر
  authorize, // بررسی نقش کاربر
  isOwner, // بررسی مالکیت
  optionalAuth, // ورود اختیاری
} = require("./middleware/auth");
const helmet = require("helmet");
const cors = require("./middleware/cors");
const cookieParser = require("cookie-parser");
const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const storeRoutes = require("./routes/store");
const adminRoutes = require("./routes/admin");

const port = process.env.ServerPort;

app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.set("trust proxy", 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/user", userRoutes);
app.use("/api/store", storeRoutes);
// app.use("/api/admin", adminRoutes);
// app.use("/api/admin", sellerRoutes);

const runExpress = () => {
  app.listen(port, () => {
    console.log(`app is runing on port : ${port}`);
  });
};

module.exports = runExpress;
