const { createClient } = require("redis");

// اتصال به Redis (اگر Redis روی همین سرور باشد)
const redisClient = createClient({
  url: process.env.RedisUrl,
});

// مدیریت خطاها
redisClient.on("error", (err) => {
  console.error("❌ Redis Connection Error:", err);
});

// اتصال به Redis
redisClient.connect().catch(console.error);

module.exports = redisClient;
