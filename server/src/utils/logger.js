// src/utils/logger.js
const fs = require("fs");
const path = require("path");

// مسیر فایل لاگ (داخل پوشه logs در ریشه پروژه)
const logDir = path.join(process.cwd(), "logs");
const logFilePath = path.join(logDir, "errors.log");

// اطمینان از وجود پوشه logs
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

/**
 * تابع اصلی لاگ کردن خطا
 * @param {Error|string} error - شیء خطا یا متن پیام
 * @param {Object} req - آبجکت درخواست (اختیاری - برای لاگ کردن اطلاعات کاربر)
 */
const logError = (error, req = null) => {
  const timestamp = new Date().toISOString();

  // استخراج اطلاعات مفید از req اگر وجود داشته باشد
  let requestInfo = "";
  if (req) {
    requestInfo = `
    [Request Info]
    - Method: ${req.method}
    - URL: ${req.originalUrl || req.url}
    - IP: ${req.ip || req.socket?.remoteAddress}
    - User-Agent: ${req.get("user-agent")}
    - Body: ${JSON.stringify(req.body || {})}
    `;
  }

  // فرمت‌بندی پیام خطا
  const errorMessage =
    error instanceof Error
      ? `${error.name}: ${error.message}\nStack: ${error.stack}`
      : String(error);

  // ساخت متن نهایی لاگ
  const logEntry = `
========================================
⏰ Time: ${timestamp}
❌ Error:
${errorMessage}${requestInfo}
========================================\n\n`;

  // نوشتن در فایل (به صورت همزمان برای سادگی و اطمینان)
  // در پروژه‌های بسیار سنگین بهتر است از fs.appendFile (Async) استفاده شود
  try {
    fs.appendFileSync(logFilePath, logEntry, "utf8");
    console.log("✅ Error logged to file:", logFilePath);
  } catch (writeErr) {
    console.error("❌ Failed to write to log file:", writeErr);
  }
};

// اکسپورت به سبک CommonJS
module.exports = logError;
