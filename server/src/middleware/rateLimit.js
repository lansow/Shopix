const rateLimit = require("express-rate-limit");
const { ipKeyGenerator } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const redisClient = require("../config/redisClient");

const getWindowMs = (option) => {
  switch (option) {
    case "1m":
    case 1:
      return 60 * 1000;
    case "5m":
    case 5:
      return 5 * 60 * 1000;
    case "15m":
    case 15:
      return 15 * 60 * 1000;
    case "30m":
    case 30:
      return 30 * 60 * 1000;
    case "1h":
    case 60:
      return 60 * 60 * 1000;
    case "6h":
      return 6 * 60 * 60 * 1000;
    case "12h":
      return 12 * 60 * 60 * 1000;
    case "1d":
      return 24 * 60 * 60 * 1000;
    default:
      return 15 * 60 * 1000;
  }
};

const Limiter = (max, customMessage, time, FailedReq) => {
  return rateLimit({
    store: new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
      prefix: "rlreg:",
    }),

    windowMs: getWindowMs(time),
    max: max,
    skipFailedRequests: FailedReq,

    // ✅ استفاده صحیح از ipKeyGenerator (نکته کلیدی)
    keyGenerator: (req) => {
      // ipKeyGenerator به طور خودکار آی‌پی را نرمال‌سازی می‌کند
      const ip = ipKeyGenerator(req);
      console.log(`🔍 Rate Limit Key: ${ip} | Path: ${req.path}`);
      return req.user?.id || ip;
    },

    handler: (req, res, next, options) => {
      const retryAfter = req.rateLimit?.resetTime
        ? Math.ceil((req.rateLimit.resetTime - Date.now()) / 1000)
        : Math.ceil(options.windowMs / 1000);

      console.warn(`⚠️ BLOCKED: IP ${req.ip} exceeded limit on ${req.path}`);

      res.status(429).json({
        success: false,
        error: {
          code: "TOO_MANY_REQUESTS",
          message: customMessage || "تعداد درخواست‌های شما بیش از حد مجاز است.",
          retryAfter: `لطفاً پس از ${retryAfter} ثانیه مجدد تلاش کنید.`,
        },
      });
    },
  });
};

module.exports = Limiter;
