// const express = require("express");
// const router = express.Router();
// const { productController } = require("../controllers");
// const { authenticate, authorize } = require("../middleware/auth");
// const limiter = require("../middleware/rateLimit");

// router.post(
//   "/",
//   authenticate,
//   storeProfileUpload.fields([
//     // یا یه اینسنس Multer جدید بساز
//     { name: "storeProfile", maxCount: 1 },
//     { name: "storeBanner", maxCount: 1 },
//   ]),
//   (req, res) => storeController.addStore(req, res),
// );
// module.exports = router;
