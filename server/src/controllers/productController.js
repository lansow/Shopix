const BaseController = require("./BaseController");
const Store = require("../models/Store");
const User = require("../models/User");
const logError = require("../utils/logger");
const { deleteOldFile, uploadDir } = require("../utils/uploadUtils");
const verifyCaptcha = require("../utils/verifyCaptcha");
const { storeValidate } = require("../validators");

class productController extends BaseController {
  constructor() {
    super();
  }

  async addStore(req, res) {
    try {
    } catch (error) {}
  }
}

module.exports = new productController();
