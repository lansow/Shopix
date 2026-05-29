const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../middleware/auth");

const generateAccessToken = (userId) => {
  return jwt.sign(
    {
      userId: userId,
      type: "access",
    },
    JWT_SECRET,
    {
      expiresIn: "7d", // ۷ روز
    },
  );
};

const generateRefreshToken = (userId) => {
  return jwt.sign(
    {
      userId: userId,
      type: "refresh",
    },
    JWT_SECRET,
    {
      expiresIn: "30d", // ۳۰ روز
    },
  );
};

const refreshAccessToken = (refreshToken) => {
  try {
    const decoded = jwt.verify(refreshToken, JWT_SECRET);

    if (decoded.type !== "refresh") {
      throw new Error("نوع توکن نامعتبر است");
    }

    return generateAccessToken(decoded.userId);
  } catch (error) {
    throw new Error("توکن رفرش نامعتبر است");
  }
};

// بررسی اعتبار توکن بدون اعتبارسنجی در دیتابیس
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  refreshAccessToken,
  verifyToken,
};
