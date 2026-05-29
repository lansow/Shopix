require("dotenv").config({ path: "./.env/.env" });
const connectDB = require("./config/db");
const runExpress = require("./app");

runExpress();
connectDB();
console.log("Redis URL:", process.env.RedisUrl);
console.log("server is up");
