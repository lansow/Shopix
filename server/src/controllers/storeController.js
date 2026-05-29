const BaseController = require("./BaseController");
const Store = require("../models/Store");
const User = require("../models/User");
const logError = require("../utils/logger");
const { deleteOldFile, uploadDir } = require("../utils/uploadUtils");
const verifyCaptcha = require("../utils/verifyCaptcha");
const { storeValidate } = require("../validators");

class storeController extends BaseController {
  constructor() {
    super();
  }

  async addStore(req, res) {
    try {
      const {
        storeName,
        storeInfo,
        storeAdress,
        storeCategory,
        website,
        captchaValue,
      } = req.body;

      if (!captchaValue || !(await verifyCaptcha(captchaValue))) {
        return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
      }

      if (!storeName || !storeInfo || !storeAdress || !storeCategory) {
        return this.error(
          res,
          "لطفا تمامی فیلد های ستاره دار را کامل کنید.",
          400,
        );
      }

      const profileImageFile =
        req.files && req.files["storeProfile"]
          ? req.files["storeProfile"][0]
          : null;
      const bannerImageFile =
        req.files && req.files["storeBanner"]
          ? req.files["storeBanner"][0]
          : null;

      const profileImagePath = profileImageFile
        ? `${uploadDir("storeProfileDir")}${profileImageFile.filename}`
        : null;
      const bannerImagePath = bannerImageFile
        ? `${uploadDir("storeProfileDir")}${bannerImageFile.filename}`
        : null;

      const existingStore = await Store.findOne({ storeName });
      if (existingStore) {
        return this.error(res, "این نام فروشگاه قبلا ثبت شده است.", 400);
      }

      const isValidBasicInfo = storeValidate("addStore", {
        storeName,
        storeInfo,
        storeAdress,
        website,
      });

      if (!isValidBasicInfo) {
        return this.error(res, "اطلاعات ورودی نامعتبر است", 400);
      }

      const newStore = new Store({
        ownerId: req.userId,
        storeName,
        storeInfo,
        storeAdress,
        storeCategory,
        website,
        storeProfile: profileImagePath,
        storeBanner: bannerImagePath,
      });

      const savedStore = await newStore.save();

      const ownerUser = await User.findById(req.userId);

      if (!ownerUser) {
        console.error(`Error: Owner user not found for userId: ${req.userId}`);
        return this.error(res, "خطا در یافتن مالک فروشگاه.", 400);
      }

      // اضافه کردن آیدی استور به لیست stores یوزر
      ownerUser.stores.push(savedStore._id);
      await ownerUser.save(); // ذخیره یوزر آپدیت شده
      // --- پایان اضافه کردن استور به یوزر ---

      return this.success(
        res,
        {
          storeId: newStore._id,
          storeName: newStore.storeName,
          message: "فروشگاه با موفقیت اضافه شد.",
        },
        201,
      );
    } catch (error) {
      logError(error, req);
      console.error("Add store error:", error);
      return this.error(res, "خطا در ثبت فروشگاه", 500);
    }
  }

  async storesList(req, res) {
    try {
      const user = await User.findById(req.userId)
        .select("-password -VerificationCode")
        .populate({
          path: "stores",
        });

      if (!user) {
        return this.error(res, "کاربر یافت نشد.", 404);
      }

      const storeInfoList = user.stores.map((store) => ({
        storeId: store._id,
        name: store.storeName,
        profile: store.storeProfile,
        banner: store.storeBanner,
        status: store.status,
        isActive: store.isActive,
        createdAt: store.createdAt,
      }));

      return this.success(
        res,
        {
          userId: user._id,
          fullName: user.fullName,
          email: user.email,
          stores: storeInfoList,
        },
        "لیست فروشگاه‌ها با موفقیت دریافت شد.",
      );
    } catch (error) {
      console.error("Error in checkAddStoreReq:", error);
      logError(error, req);
      return this.error(res, "خطا در دریافت اطلاعات فروشگاه‌ها", 500);
    }
  }

  async StoreProfile(req, res) {
    try {
      const { storeName } = req.body;
      const existingStore = await Store.findOne({ storeName });
      const status = existingStore.status;
      console.log(status);
      if (!existingStore) {
        return this.error(res, "فروشگاه پیدا نشد.", 404);
      }

      if (`${existingStore.ownerId}` == `${req.userId}`) {
        return this.success(res, {
          Store: {
            name: existingStore.storeName,
            info: existingStore.storeInfo,
            adress: existingStore.storeAdress,
            category: existingStore.storeCategory,
            website: existingStore.website,
            profile: existingStore.storeProfile,
            banner: existingStore.storeBanner,
            status,
            isActive: existingStore.isActive,
            createdAt: existingStore.createdAt,
          },
          isOwner: true,
        });
      } else {
        if (status == "denyed" || status == "check") {
          return this.error(res, "فروشگاه پیدا نشد.", 404);
        } else {
          return this.success(res, {
            Store: {
              name: existingStore.storeName,
              info: existingStore.storeInfo,
              adress: existingStore.storeAdress,
              category: existingStore.storeCategory,
              website: existingStore.website,
              profile: existingStore.storeProfile,
              banner: existingStore.storeBanner,
              isActive: existingStore.isActive,
              createdAt: existingStore.createdAt,
            },
            isOwner: false,
          });
        }
      }
    } catch (error) {
      console.error("Error in checkAddStoreReq:", error);
      logError(error, req);
      return this.error(res, "خطا در دریافت اطلاعات فروشگاه‌ها", 500);
    }
  }

  async addProduct(req, res) {
    try {
      console.log(req);
      // const {
      //   // productName,
      //   // productPrice,
      //   // slug,
      //   // discountPrice,
      //   // discription,
      //   // image,
      //   // category,
      //   // gallery,
      //   // stock,
      //   // isActive,
      //   // storeId,
      //   // captchaValue,
      // } = req.body;

      // if (!captchaValue || !(await verifyCaptcha(captchaValue))) {
      //   return this.error(res, "کپچا را به درستی تکمیل کنید.", 400);
      // }

      // if (true) {
      //   return this.error(
      //     res,
      //     "لطفا تمامی فیلد های ستاره دار را کامل کنید.",
      //     400,
      //   );
      // }

      // const profileImageFile =
      //   req.files && req.files["storeProfile"]
      //     ? req.files["storeProfile"][0]
      //     : null;
      // const bannerImageFile =
      //   req.files && req.files["storeBanner"]
      //     ? req.files["storeBanner"][0]
      //     : null;

      // const profileImagePath = profileImageFile
      //   ? `${uploadDir("storeProfileDir")}${profileImageFile.filename}`
      //   : null;
      // const bannerImagePath = bannerImageFile
      //   ? `${uploadDir("storeProfileDir")}${bannerImageFile.filename}`
      //   : null;

      // const existingStore = await Store.findOne({ storeName });
      // if (existingStore) {
      //   return this.error(res, "این نام فروشگاه قبلا ثبت شده است.", 400);
      // }

      // const isValidBasicInfo = storeValidate("addStore", {
      //   storeName,
      //   storeInfo,
      //   storeAdress,
      //   website,
      // });

      // if (!isValidBasicInfo) {
      //   return this.error(res, "اطلاعات ورودی نامعتبر است", 400);
      // }

      // const newStore = new Store({
      //   ownerId: req.userId,
      //   storeName,
      //   storeInfo,
      //   storeAdress,
      //   storeCategory,
      //   website,
      //   storeProfile: profileImagePath,
      //   storeBanner: bannerImagePath,
      // });

      // const savedStore = await newStore.save();

      // const ownerUser = await User.findById(req.userId);

      // if (!ownerUser) {
      //   console.error(`Error: Owner user not found for userId: ${req.userId}`);
      //   return this.error(res, "خطا در یافتن مالک فروشگاه.", 400);
      // }

      // // اضافه کردن آیدی استور به لیست stores یوزر
      // ownerUser.stores.push(savedStore._id);
      // await ownerUser.save(); // ذخیره یوزر آپدیت شده
      // // --- پایان اضافه کردن استور به یوزر ---

      return this.success(
        res,
        {
          message: "کالا با موفقیت افزوده شد.",
        },
        201,
      );
    } catch (error) {
      console.error("Error in checkAddStoreReq:", error);
      logError(error, req);
      return this.error(res, `${error}`, 500);
    }
  }

  async getProducts(req, res) {
    try {
    } catch (error) {}
  }

  async updateProduct(req, res) {
    try {
    } catch (error) {}
  }

  async deleteProduct(req, res) {
    try {
    } catch (error) {}
  }

  async updateInventory(req, res) {
    try {
    } catch (error) {}
  }

  async updatePrices(req, res) {
    try {
    } catch (error) {}
  }

  async orders(req, res) {
    try {
    } catch (error) {}
  }

  async orderCase(req, res) {
    try {
    } catch (error) {}
  }

  async updateApprovedOrderCase(req, res) {
    try {
    } catch (error) {}
  }

  async StoreAdminPanelData(req, res) {
    try {
    } catch (error) {}
  }
}

module.exports = new storeController();
