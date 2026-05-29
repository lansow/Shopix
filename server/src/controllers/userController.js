const BaseController = require("./BaseController");
const User = require("../models/User");
const logError = require("../utils/logger");
const bcrypt = require("bcrypt");
const generateSecureCode = require("../utils/verifyCodegen");
const { deleteOldFile, uploadDir } = require("../utils/uploadUtils");
const {
  generateAccessToken,
  generateRefreshToken,
  refreshAccessToken,
} = require("../utils/jwt");
const verifyCaptcha = require("../utils/verifyCaptcha");
const checkDuplicate = require("../utils/authCheckDuplicate");
const { userValidate } = require("../validators");

class UserController extends BaseController {
  constructor() {
    super();
  }

  // 🔓 ثبت‌نام کاربر (عمومی)
  async registerUser(req, res) {
    try {
      const { fullName, email, password, captchaValue } = req.body;

      if (!captchaValue) {
        return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
      } else {
        const checkCaptcah = await verifyCaptcha(captchaValue);
        if (!checkCaptcah) {
          return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
        }
      }

      if (!fullName || !email || !password) {
        return this.error(res, "لطفا تمامی فیلد ها را کامل کنید.", 400);
      }

      // بررسی وجود کاربر
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return this.error(res, "این ایمیل قبلا ثبت شده است.", 400);
      }

      const isvalid = userValidate("register", {
        email,
        fullName,
        password,
      });

      if (isvalid) {
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
          fullName,
          email,
          password: hashedPassword,
          VerificationCode: await generateSecureCode(),
          role: "user",
          isActive: false,
        });

        await newUser.save();

        return this.success(
          res,
          {
            fullName: newUser.fullName,
            email: newUser.email,
            message: "لینک فعال سازی حساب به ایمیل شما ارسال شد.",
          },
          201,
        );
      } else {
        return this.error(res, "اطلاعات وارد شده نامعتبر است", 400);
      }
    } catch (error) {
      logError(error, req);
      console.error("Register error:", error);
      return this.error(res, "خطا در ثبت‌نام", 500);
    }
  }

  async loginUser(req, res) {
    try {
      const { email, password, captchaValue } = req.body;

      if (!captchaValue) {
        return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
      } else {
        const checkCaptcah = await verifyCaptcha(captchaValue);
        if (!checkCaptcah) {
          return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
        }
      }

      if (!email || !password) {
        return this.error(res, "ایمیل و رمز عبور الزامی است", 400);
      }

      const user = await User.findOne({ email });
      if (!user) {
        return this.error(res, "شماره تلفن یا رمز عبور اشتباه است", 401);
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return this.error(res, "شماره تلفن یا رمز عبور اشتباه است", 401);
      }

      if (!user.isActive) {
        return this.error(
          res,
          "حساب کاربری شما فعال نیست. لطفاً ابتدا حساب خود را فعال کنید",
          403,
        );
      }

      // تولید توکن‌ها
      const accessToken = generateAccessToken(user._id);
      const refreshToken = generateRefreshToken(user._id);

      // 6. تنظیم Refresh Token در Cookie امن
      // نکته: در محیط پروداکشن حتماً secure: true باشد
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true, // غیرقابل دسترسی برای JS (جلوگیری از XSS)
        secure: process.env.NODE_ENV === "production", // فقط از طریق HTTPS ارسال شود
        sameSite: "strict", // جلوگیری از حملات CSRF
        maxAge: 7 * 24 * 60 * 60 * 1000, // عمر کوکی (مثلاً ۷ روز)
        path: "/", // دسترسی در تمام مسیرها
        // domain: '.yourdomain.com' // در صورت نیاز برای ساب‌دامین‌ها
      });

      // حذف فیلدهای حساس از پاسخ
      const userResponse = user.toObject();
      delete userResponse.password;
      delete userResponse.VerificationCode;
      delete userResponse.__v;

      return this.success(
        res,
        {
          user: userResponse,
          tokens: {
            accessToken, // کلاینت این را برای درخواست‌های بعدی استفاده می‌کند
            // refreshToken در بادی ارسال نمی‌شود (چون در کوکی است)
          },
        },
        "ورود موفقیت‌آمیز بود",
      );
    } catch (error) {
      console.error("Login error:", error);
      return this.error(res, "خطا در ورود به سیستم", 500);
    }
  }

  // 🔓 تأیید کد کاربر (عمومی)
  async verifyUser(req, res) {
    try {
      const { email, code, captchaValue } = req.body;

      if (!captchaValue) {
        return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
      } else {
        const checkCaptcah = await verifyCaptcha(captchaValue);
        if (!checkCaptcah) {
          return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
        }
      }

      if (!email || !code) {
        return this.error(res, "ایمیل و کد تأیید الزامی است", 400);
      }

      const user = await User.findOne({
        email,
        VerificationCode: code,
      });

      if (!user) {
        return this.error(res, "کد تأیید نامعتبر است", 400);
      }

      user.isActive = true;
      user.VerificationCode = null;
      await user.save();

      return this.success(res, {
        message: "حساب کاربری شما با موفقیت فعال شد",
      });
    } catch (error) {
      console.error("Verify error:", error);
      return this.error(res, "خطا در تأیید حساب", 500);
    }
  }

  // 🔐 دریافت پروفایل کاربر (نیاز به احراز هویت)
  async getProfile(req, res) {
    try {
      // req.user از middleware authenticate آمده
      const user = await User.findById(req.userId).select(
        "-password -smsVerificationCode",
      );

      if (!user) {
        return this.error(res, "کاربر یافت نشد", 404);
      }

      return this.success(res, { user }, "اطلاعات پروفایل با موفقیت دریافت شد");
    } catch (error) {
      console.error("Get profile error:", error);
      return this.error(res, "خطا در دریافت پروفایل", 500);
    }
  }

  // 🔐 آپدیت پروفایل کاربر (نیاز به احراز هویت)
  async updateProfile(req, res) {
    try {
      // 1. آماده‌سازی آبجکت آپدیت
      const updateData = {};

      // بررسی فیلدهای متنی (فقط اگر در ریکوئست ارسال شده باشند)
      const { fullName, address } = req.body;

      if (fullName) updateData.fullName = fullName;
      if (address) updateData.address = address;

      // 2. بررسی فایل آپلود شده
      if (req.file) {
        // افزودن مسیر جدید به آبجکت آپدیت
        console.log(updateData, req.file);
        updateData.avatar = `${uploadDir("avatarDir")}${req.file.filename}`;
        console.log(updateData, req.file, uploadDir("avatarDir"));

        // پیدا کردن کاربر برای حذف عکس قدیمی (اگر وجود داشته باشد)
        const currentUser = await User.findById(req.userId);
        if (currentUser && currentUser.avatar) {
          // حذف فیزیکی فایل قدیمی از سرور
          deleteOldFile(currentUser.avatar);
        }
      }

      // اگر هیچ فیلدی برای آپدیت وجود نداشت
      if (Object.keys(updateData).length === 0) {
        return this.error(
          res,
          "هیچ اطلاعاتی برای به‌روزرسانی ارسال نشده است",
          400,
        );
      }

      // افزودن زمان آپدیت
      updateData.updatedAt = Date.now();

      // 3. اعمال تغییرات در دیتابیس
      const updatedUser = await User.findByIdAndUpdate(req.userId, updateData, {
        new: true,
        runValidators: true,
      }).select("-password -VerificationCode");

      if (!updatedUser) {
        return this.error(res, "کاربر یافت نشد", 404);
      }

      return this.success(
        res,
        { user: updatedUser },
        "پروفایل با موفقیت به‌روزرسانی شد",
      );
    } catch (error) {
      console.error("Update profile error:", error);

      // مدیریت خطاهای Multer
      if (error.code === "LIMIT_FILE_SIZE") {
        return this.error(
          res,
          "حجم فایل تصویر بیش از حد مجاز است (۲ مگابایت)",
          400,
        );
      }

      return this.error(res, "خطا در به‌روزرسانی پروفایل", 500);
    }
  }

  // 🔐 حذف حساب کاربری (نیاز به احراز هویت)
  async deleteProfile(req, res) {
    try {
      // حذف کاربر جاری
      const deletedUser = await User.findByIdAndDelete(req.userId);

      if (!deletedUser) {
        return this.error(res, "کاربر یافت نشد", 404);
      }

      return this.success(res, null, "حساب کاربری شما با موفقیت حذف شد");
    } catch (error) {
      console.error("Delete profile error:", error);
      return this.error(res, "خطا در حذف حساب کاربری", 500);
    }
  }

  // 🔓 تمدید توکن دسترسی (عمومی - اما نیاز به refreshToken دارد)
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        return this.error(res, "توکن رفرش الزامی است", 400);
      }

      // تمدید توکن
      const newAccessToken = refreshAccessToken(refreshToken);

      return this.success(
        res,
        { accessToken: newAccessToken },
        "توکن با موفقیت تمدید شد",
      );
    } catch (error) {
      console.error("Refresh token error:", error);
      return this.error(res, "توکن رفرش نامعتبر است", 401);
    }
  }

  // 🔐 خروج از سیستم (نیاز به احراز هویت)
  async logout(req, res) {
    try {
      return this.success(res, null, "خروج موفقیت‌آمیز بود");
    } catch (error) {
      console.error("Logout error:", error);
      return this.error(res, "خطا در خروج از سیستم", 500);
    }
  }
}

module.exports = new UserController();
