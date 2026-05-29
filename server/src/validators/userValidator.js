const z = require("zod");
const { zIranianMobile } = require("zod-ir");

const persianNameRegex = /^[\u0600-\u06FF\u200C\s]+$/;

const registerSchema = z.object({
  email: z
    .string({ required_error: "ایمیل الزامی است" })
    .email("ایمیل وارد شده معتبر نیست"),
  fullName: z
    .string({ required_error: "نام کامل الزامی است" })
    .min(3, "نام کامل باید حداقل ۳ کاراکتر باشد")
    .max(50, "نام کامل نباید بیشتر از ۵۰ کاراکتر باشد")
    .trim()
    .regex(persianNameRegex, "نام کامل باید فقط شامل حروف فارسی باشد")
    .refine((val) => val.split(/\s+/).filter(Boolean).length >= 2, {
      message: "نام کامل باید شامل نام و نام خانوادگی باشد",
    }),
  password: z
    .string({ required_error: "رمز عبور الزامی است" })
    .min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد")
    .regex(/[A-Za-z]/, "رمز عبور باید شامل حروف انگلیسی باشد")
    .regex(/[0-9]/, "رمز عبور باید شامل عدد باشد"),
});

const register = (data) => {
  try {
    console.log("🔍 Data received:", data);
    const validData = registerSchema.parse(data);
    console.log("✅ Valid data:", validData);
    return true;
  } catch (error) {
    // 🚨 چاپ خطاها برای دیباگ کردن (بسیار مهم)
    if (error.errors) {
      console.log(
        "❌ Validation errors:",
        error.errors.map((e) => e.message),
      );
    } else {
      console.log("❌ Unknown error:", error);
    }
    return false;
  }
};

const userValidate = (form, data) => {
  switch (form) {
    case "register":
      return register(data);
  }
};

module.exports = userValidate;
