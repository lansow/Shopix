// src/controllers/BaseController.js
class BaseController {
  constructor() {}

  success(res, data, message = "Success", statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  error(res, message = "Error", statusCode = 400) {
    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
}

module.exports = BaseController;
