const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JwtSecret;

// Middleware اصلی برای احراز هویت
const authenticate = async (req, res, next) => {
  try {
    // ۱. دریافت توکن از هدر
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "لطفاً وارد حساب کاربری خود شوید",
      });
    }

    const token = authHeader.split(" ")[1];

    // ۲. بررسی اعتبار توکن
    const decoded = jwt.verify(token, JWT_SECRET);

    // ۳. پیدا کردن کاربر در دیتابیس
    const user = await User.findById(decoded.userId).select(
      "-password -smsVerificationCode",
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "کاربر یافت نشد",
      });
    }

    // ۴. بررسی فعال بودن حساب
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        error: "حساب کاربری شما غیرفعال است",
      });
    }

    // ۵. اضافه کردن کاربر به request object
    req.user = user;
    req.userId = user._id;

    next();
  } catch (error) {
    // خطاهای مختلف JWT
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        error: "توکن معتبر نیست",
      });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: "توکن منقضی شده است",
      });
    }

    // خطاهای دیگر
    console.error("Authentication error:", error);
    return res.status(500).json({
      success: false,
      error: "خطا در احراز هویت",
    });
  }
};

// Middleware برای بررسی Role
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "ابتدا باید وارد شوید",
      });
    }

    const userRole = req.user.role;

    // بررسی مجوز دسترسی
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: "شما دسترسی لازم برای این عملیات را ندارید",
      });
    }

    next();
  };
};

// Middleware برای مالکیت (کاربر فقط به اطلاعات خودش دسترسی دارد)
const isOwner = (modelName, idParam = "id") => {
  return async (req, res, next) => {
    try {
      const Model = require(`../models/${modelName}`);
      const documentId = req.params[idParam];

      // پیدا کردن سند
      const document = await Model.findById(documentId);

      if (!document) {
        return res.status(404).json({
          success: false,
          error: "موردی یافت نشد",
        });
      }

      // بررسی مالکیت
      const ownerId = document.user
        ? document.user.toString()
        : document.userId?.toString();

      if (ownerId !== req.userId.toString() && req.user.role !== "admin") {
        return res.status(403).json({
          success: false,
          error: "شما فقط به اطلاعات خود دسترسی دارید",
        });
      }

      next();
    } catch (error) {
      console.error("Ownership check error:", error);
      return res.status(500).json({
        success: false,
        error: "خطا در بررسی مالکیت",
      });
    }
  };
};

// Middleware برای public/private routes (اختیاری)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET);

      const user = await User.findById(decoded.userId).select(
        "-password -smsVerificationCode",
      );

      if (user && user.isActive) {
        req.user = user;
        req.userId = user._id;
        req.isAuthenticated = true;
      }
    }

    req.isAuthenticated = !!req.user;
    next();
  } catch (error) {
    // اگر توکن مشکل داشت، ادامه بده بدون auth
    req.isAuthenticated = false;
    next();
  }
};

module.exports = {
  authenticate,
  authorize,
  isOwner,
  optionalAuth,
  JWT_SECRET,
};
