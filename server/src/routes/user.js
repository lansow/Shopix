const express = require("express");
const router = express.Router();
const { userController } = require("../controllers");
const { authenticate, authorize } = require("../middleware/auth");
const limiter = require("../middleware/rateLimit");
const {
  uploads: { usreProfileUpload },
} = require("../utils/uploadUtils");

// 🔓 عمومی - همه دسترسی دارند
router.post(
  "/register",
  limiter(30, "تعداد درخواست بیش از حد", "1m", false),
  (req, res) => userController.registerUser(req, res),
);
router.post("/login", (req, res) => userController.loginUser(req, res));
router.post("/verify", (req, res) => userController.verifyUser(req, res));

// 🔐 محافظت شده - فقط کاربر واردشده
router.get("/profile", authenticate, (req, res) =>
  userController.getProfile(req, res),
);
router.post("/logout", authenticate, (req, res) =>
  userController.logout(req, res),
);
router.post("/refresh-token", (req, res) =>
  userController.refreshToken(req, res),
);

// 🔐 محافظت شده - کاربر فقط اطلاعات خودش را آپدیت می‌کند
router.put(
  "/profile",
  authenticate,
  usreProfileUpload.single("avatar"),
  (req, res) => userController.updateProfile(req, res),
);

// 🔐 محافظت شده - کاربر فقط خودش را حذف می‌کند
router.delete("/profile", authenticate, (req, res) =>
  userController.deleteProfile(req, res),
);

module.exports = router;
