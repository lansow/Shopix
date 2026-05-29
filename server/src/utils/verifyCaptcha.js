const verifyCaptcha = async (token) => {
  // const secretKey = process.env.RECAPTCHA_SECRET_KEY; // کلید سکرت Recaptcha
  // const url = `https://www.google.com/recaptcha/api/siteverify`;

  // const requestBody = {
  //   secret: secretKey,
  //   response: token,
  // };

  // try {
  //   // ارسال درخواست به گوگل برای اعتبارسنجی توکن
  //   const response = await axios.post(url, null, { params: requestBody });

  //   // بررسی نتیجه اعتبارسنجی
  //   if (response.data.success) {
  //     console.log("توکن معتبر است.");
  //     return true;
  //   } else {
  //     console.error("توکن نامعتبر است:", response.data["error-codes"]);
  //     return false;
  //   }
  // } catch (error) {
  //   console.error("خطا در اعتبارسنجی reCAPTCHA:", error);
  //   return false;
  // }
  return true;
};

module.exports = verifyCaptcha;
