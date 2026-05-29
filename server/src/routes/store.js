const express = require("express");
const router = express.Router();
const { storeController } = require("../controllers");
const { authenticate, authorize } = require("../middleware/auth");
const limiter = require("../middleware/rateLimit");
const {
  uploads: { storeProfileUpload, productImageUpload },
} = require("../utils/uploadUtils");

router.post(
  "/add",
  authenticate,
  storeProfileUpload.fields([
    // یا یه اینسنس Multer جدید بساز
    { name: "storeProfile", maxCount: 1 },
    { name: "storeBanner", maxCount: 1 },
  ]),
  (req, res) => storeController.addStore(req, res),
);
router.get("/stores-list", authenticate, (req, res) =>
  storeController.storesList(req, res),
);
router.post(
  "/profile",
  authenticate,
  // limiter(30, "تعداد درخواست بیش از حد", "1m", false),
  (req, res) => storeController.StoreProfile(req, res),
);
router.post(
  "/add-product",
  authenticate,
  productImageUpload.fields([
    // یا یه اینسنس Multer جدید بساز
    { name: "image", maxCount: 1 },
    { name: "gallery", maxCount: 15 },
  ]),
  (req, res) => {
    console.log(req);
    storeController.addProduct(req, res);
  },
);
router.get("/get-products", authenticate, (req, res) =>
  storeController.getProducts(req, res),
);
router.put(
  "/update-product",
  authenticate,
  limiter(30, "", "1m", false),
  (req, res) => storeController.updateProduct(req, res),
);
router.delete("/delete-product", authenticate, (req, res) =>
  storeController.deleteProduct(req, res),
);
router.put(
  "/update-inventory",
  authenticate,
  limiter(30, "تعداد درخواست بیش از حد", "1m", false),
  (req, res) => storeController.updateInventory(req, res),
);
router.put(
  "/update-prices",
  authenticate,
  limiter(30, "", "1m", false),
  (req, res) => storeController.updatePrices(req, res),
);
router.get("/orders", authenticate, (req, res) =>
  storeController.orders(req, res),
);
router.post("/order-case", authenticate, (req, res) =>
  storeController.orderCase(req, res),
);
router.put("/update-order-case", authenticate, (req, res) =>
  storeController.updateApprovedOrderCase(req, res),
);
router.get("/admin-panel", authenticate, (req, res) =>
  storeController.StoreAdminPanelData(req, res),
);
module.exports = router;
