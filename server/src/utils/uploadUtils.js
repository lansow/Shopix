// utils/uploadUtils.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// اطمینان از وجود پوشه آپلود
const usreProfileDir = "uploads/user/profile";
if (!fs.existsSync(usreProfileDir)) {
  fs.mkdirSync(usreProfileDir, { recursive: true });
}
const storeProfileDir = "uploads/store/profile/";
if (!fs.existsSync(storeProfileDir)) {
  fs.mkdirSync(storeProfileDir, { recursive: true });
}
const productImageDir = "uploads/store/banner/";
if (!fs.existsSync(productImageDir)) {
  fs.mkdirSync(productImageDir, { recursive: true });
}

const uploadDir = (type) => {
  switch (type) {
    case "usreProfileDir":
      return usreProfileDir;
    case "storeProfileDir":
      return storeProfileDir;
    case "productImageDir":
      return productImageDir;
  }
};

const usreProfileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, usreProfileDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    // نام فایل: avatar-userId-timestamp.ext
    cb(null, `profile-${req.userId}-${uniqueSuffix}${ext}`);
  },
});

const storeProfileStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, storeProfileDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    // نام فایل: avatar-userId-timestamp.ext
    cb(null, `profile-${uniqueSuffix}${ext}`);
  },
});

const productImageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, productImageDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    // نام فایل: avatar-userId-timestamp.ext
    cb(null, `banner-${uniqueSuffix}${ext}`);
  },
});

// فیلتر برای قبول فقط فایل‌های تصویری
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("فقط فرمت‌های تصویر (jpg, png, webp) مجاز هستند"));
  }
};

// ایجاد اینستنس multer
const usreProfileUpload = multer({
  storage: usreProfileStorage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // محدودیت ۲ مگابایت
});

const storeProfileUpload = multer({
  storage: storeProfileStorage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // محدودیت ۲ مگابایت
});

const productImageUpload = multer({
  storage: productImageStorage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // محدودیت ۲ مگابایت
});

/**
 * تابع کمکی برای حذف فایل قدیمی از دیسک
 * @param {string} oldFilePath - مسیر فایل در دیتابیس (مثلاً /uploads/avatars/...)
 */
const deleteOldFile = (oldFilePath) => {
  if (!oldFilePath) return;

  // تبدیل مسیر نسبی دیتابیس به مسیر مطلق در سرور
  const absolutePath = path.join(__dirname, "..", oldFilePath);
  // console.log(absolutePath);
  if (fs.existsSync(absolutePath)) {
    fs.unlinkSync(absolutePath);
    console.log(`فایل قدیمی حذف شد: ${absolutePath}`);
  }
};

module.exports = {
  uploads: {
    usreProfileUpload,
    storeProfileUpload,
    productImageUpload,
  },
  deleteOldFile,
  uploadDir,
};
