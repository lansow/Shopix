require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail", // یا هر سرویس ایمیل دیگری که استفاده می‌کنید
  auth: {
    user: process.env.EmailUser, // ایمیل شما
    pass: process.env.EmailPass, // پسورد شما
  },
});

module.exports = transporter;
