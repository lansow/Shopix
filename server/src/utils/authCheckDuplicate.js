exports.checkDuplicate = async (req, res) => {
  const { key, value } = req.body;

  // کلیدهای مجاز
  const allowedKeys = ["email", "phone", "username"];

  // بررسی وجود کلید و مقدار
  if (!key || !value) {
    return res.status(400).json({
      message: "کلید و مقدار باید ارسال شوند.",
    });
  }

  // بررسی معتبر بودن کلید
  if (!allowedKeys.includes(key)) {
    return res.status(400).json({
      message: "کلید نامعتبر است.",
    });
  }

  // ساختن کوئری به‌صورت داینامیک بر اساس کلید و مقدار
  let query = {};
  query[key] = value;

  try {
    // جستجو برای کاربر با فیلد مورد نظر
    const user = await User.findOne(query);
    if (user) {
      return res.status(400).json({
        message: `لطفا ${key} دیگری وارد کنید.`,
      });
    } else {
      return res.status(200).json({
        success: true,
        message: `${key} تکراری نیست.`,
      });
    }
  } catch (error) {
    console.error("Error checking for duplicates:", error);
    return res.status(500).json({
      message: "خطا در سرور.",
    });
  }
};
