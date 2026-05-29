const cors = require("cors");

const corsOptions = {
  origin: true, // برای محیط توسعه OK است، اما در تولید باید لیست دامنه‌ها را مشخص کنید
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
};

// ✅ نام تابع را به cors تغییر دهید تا گیج‌کننده نباشد
const corsMiddleware = () => {
  return cors(corsOptions);
};

module.exports = corsMiddleware;
