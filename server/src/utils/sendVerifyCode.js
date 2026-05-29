const randomize = require("randomatic");

exports.sendVerificationCode = async (req, res) => {
  const { email, phone, name } = req.body;

  try {
    const emailVerificationCode = randomize("0", 6);
    await EmailVerification.findOneAndUpdate(
      {
        email,
      },
      {
        emailVerificationCode,
      },
      {
        upsert: true,
        new: true,
      },
    );
    const htmlContent = ``;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "کد تأیید ایمیل",
      html: htmlContent,
    };
    await transporter.sendMail(mailOptions);

    res.status(200).json({
      message: "کدهای تأیید به ایمیل و شماره تلفن ارسال شدند.",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "خطا در سرور.",
    });
  }

  res.status(200).json({
    message: "کدهای تأیید به ایمیل و شماره تلفن ارسال شدند.",
  });
};
