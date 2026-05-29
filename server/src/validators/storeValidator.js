const z = require("zod");

const persianNameRegex = /^[\u0600-\u06FF\u200C\s]+$/;

const registerSchema = z.object({
  storeName: z
    .string({ required_error: "نام فروشگاه الزامی میباشد" })
    .min(3, "نام فروشگاه باید حداقل 5 کاراکتر باشد")
    .max(50, "نام کامل نباید بیشتر از ۵۰ کاراکتر باشد")
    .trim()
    .regex(persianNameRegex, "نام کامل باید فقط شامل حروف فارسی باشد"),
  storeInfo: z
    .string({ required_error: "نام فروشگاه الزامی میباشد" })
    .min(3, "نام فروشگاه باید حداقل 5 کاراکتر باشد")
    .max(50, "نام کامل نباید بیشتر از ۵۰ کاراکتر باشد")
    .trim()
    .regex(persianNameRegex, "نام کامل باید فقط شامل حروف فارسی باشد"),
  storeAdress: z
    .string({ required_error: "نام فروشگاه الزامی میباشد" })
    .min(3, "نام فروشگاه باید حداقل 5 کاراکتر باشد")
    .max(50, "نام کامل نباید بیشتر از ۵۰ کاراکتر باشد")
    .trim()
    .regex(persianNameRegex, "نام کامل باید فقط شامل حروف فارسی باشد"),
  website: z.httpUrl("ادرس وبسایت را در قالب 'https://example.com' وارد کنید."),
});

const register = (data) => {
  try {
    console.log("🔍 Data received:", data);
    const validData = registerSchema.parse(data);
    console.log("✅ Valid data:", validData);
    return true;
  } catch (error) {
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

const storeValidate = (form, data) => {
  switch (form) {
    case "addStore":
      return register(data);
  }
};

module.exports = storeValidate;
