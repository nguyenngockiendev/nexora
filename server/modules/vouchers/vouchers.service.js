const Users = require("../users/Users");
const Vouchers = require("./Vouchers");
const Courses = require("../courses/Courses");
const mongoose = require("mongoose");
const { expirePendingOrders } = require("../payments/payments.service");

const GetVoucherForCouser = async (data, userId) => {
  try {
    await expirePendingOrders();
    if (
      !Array.isArray(data) ||
      data.length === 0 ||
      data.some((id) => !mongoose.isObjectIdOrHexString(id))
    ) {
      throw { status: 400, message: "Danh sách khóa học không hợp lệ!" };
    }
    const voucherid = await Vouchers.find({
      isActive: true,
      $or: [
        {
          applicableCourses: {
            $in: data,
          },
        },
        {
          applicableCourses: {
            $size: 0,
          },
        },
      ],
    });

    const arrVou = [];
    for (const item of voucherid) {
      if (item.usageLimit > 0 && item.usedCount >= item.usageLimit) continue;

      if (item.expiryDate && new Date(item.expiryDate) <= new Date()) {
        continue;
      }
      if (item.usedBy?.some((id) => String(id) === String(userId))) continue;
      arrVou.push({
        _id: item._id,
        code: item.code,
        discountType: item.discountType,
        discountValue: item.discountValue,
        applicableCourses: item.applicableCourses,
        expiryDate: item.expiryDate,
        description: item.description,
      });
    }
    return arrVou;
  } catch (error) {
    throw error;
  }
};

const CreateVoucher = async (data) => {
  try {
    if (typeof data.code !== "string" || !data.code.trim()) {
      throw { status: 400, message: "Vui lòng nhập mã giảm giá hợp lệ!" };
    }
    if (
      data.applicableCourses != null &&
      (!Array.isArray(data.applicableCourses) ||
        data.applicableCourses.some(
          (id) => !mongoose.isObjectIdOrHexString(id),
        ))
    ) {
      throw {
        status: 400,
        message: "Danh sách khóa học áp dụng không hợp lệ!",
      };
    }
    const uppercase = data.code.trim().toUpperCase();
    const isExitsVoucher = await Vouchers.findOne({ code: uppercase });
    if (isExitsVoucher) {
      throw { status: 400, message: "Voucher này đã tồn tại.Hãy tạo mã khác!" };
    }
    if (data.discountValue < 0) {
      throw { status: 400, message: "Giá trị phải > 0!" };
    }
    if (!data.expiryDate || new Date(data.expiryDate) <= new Date()) {
      throw {
        status: 400,
        message: "Hạn sử dụng không phải là ngày khóa khứ!",
      };
    }
    if (data.discountType === "percentage") {
      if (data.discountValue < 1 || data.discountValue > 100) {
        throw { status: 400, message: "Mã giảm giá từ 1% - 100%!" };
      }
    }
    if (data.discountType === "fixed") {
      if (data.discountValue < 1000) {
        throw {
          status: 400,
          message: "Mã giảm giá không được nhỏ hơn 1000.đ!",
        };
      }
    }
    if (data.role === "instructor") {
      if (!data.applicableCourses || data.applicableCourses.length === 0) {
        throw {
          status: 400,
          message: "Giảng viên bắt buộc phải chọn ít nhất một khóa học!",
        };
      }
      const ownedCourses = await Courses.find({
        _id: { $in: data.applicableCourses },
        instructor: data.userId,
      }).distinct("_id");
      if (ownedCourses.length !== data.applicableCourses.length) {
        throw {
          status: 403,
          message: "Bạn chỉ có thể tạo voucher cho khóa học của chính mình!",
        };
      }
    }
    const newVoucher = await Vouchers.create({
      code: uppercase,
      discountType: data.discountType,
      usageLimit: data.usageLimit,
      usedCount: 0,
      usedBy: [],
      discountValue: data.discountValue,
      applicableCourses: data.applicableCourses || [],
      expiryDate: data.expiryDate,
      createdBy: data.userId,
      description: data.description || "",
    });
    return newVoucher;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const getVoucherByid = async (data) => {
  try {
    let filter = {};

    if (data.role === "instructor") {
      filter.createdBy = data.userId;
    }

    const result = await Vouchers.find(filter);
    if (result.length === 0) {
      return [];
    }
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const updateVoucherbyid = async (data) => {
  try {
    if (!mongoose.isObjectIdOrHexString(data.vouchersid)) {
      throw { status: 400, message: "Mã định danh voucher không hợp lệ!" };
    }
    if (typeof data.code !== "string" || !data.code.trim()) {
      throw { status: 400, message: "Vui lòng nhập mã giảm giá hợp lệ!" };
    }
    if (
      data.applicableCourses != null &&
      (!Array.isArray(data.applicableCourses) ||
        data.applicableCourses.some(
          (id) => !mongoose.isObjectIdOrHexString(id),
        ))
    ) {
      throw {
        status: 400,
        message: "Danh sách khóa học áp dụng không hợp lệ!",
      };
    }
    const countVou = await Vouchers.findById(data.vouchersid);
    if (!countVou) {
      throw { status: 404, message: "Không tìm thấy voucher!" };
    }
    if (
      data.role === "instructor" &&
      countVou.createdBy.toString() !== data.userId.toString()
    ) {
      throw {
        status: 403,
        message: "Bạn không có quyền chỉnh sửa voucher này!",
      };
    }

    const uppercase = data.code.trim().toUpperCase();
    if (countVou.usedCount > 0) {
      throw {
        status: 403,
        message: "Mã đang được sử dụng. bạn không thể chỉnh sửa!",
      };
    }
    if (data.usageLimit < 0) {
      throw { status: 403, message: "Giới hạn mã không được < 0!" };
    }

    if (!data.expiryDate || new Date(data.expiryDate) <= new Date()) {
      throw {
        status: 400,
        message: "Hạn sử dụng không phải là ngày khóa khứ!",
      };
    }
    if (data.discountType === "percentage") {
      if (data.discountValue < 1 || data.discountValue > 100) {
        throw { status: 400, message: "Mã giảm giá từ 1% - 100%!" };
      }
    }
    if (data.discountType === "fixed") {
      if (data.discountValue < 1000) {
        throw {
          status: 400,
          message: "Mã giảm giá không được nhỏ hơn 1000.đ!",
        };
      }
    }
    if (data.role === "instructor") {
      if (!data.applicableCourses || data.applicableCourses.length === 0) {
        throw {
          status: 400,
          message: "Giảng viên bắt buộc phải chọn ít nhất một khóa học!",
        };
      }
      const ownedCourses = await Courses.find({
        _id: { $in: data.applicableCourses },
        instructor: data.userId,
      }).distinct("_id");
      if (ownedCourses.length !== data.applicableCourses.length) {
        throw {
          status: 403,
          message:
            "Bạn chỉ có thể áp dụng voucher cho khóa học của chính mình!",
        };
      }
    }
    const result = await Vouchers.findByIdAndUpdate(
      data.vouchersid,
      {
        code: uppercase,
        discountType: data.discountType,
        usageLimit: data.usageLimit,
        discountValue: data.discountValue,
        applicableCourses: data.applicableCourses || [],
        expiryDate: data.expiryDate,
        description: data.description || "",
      },
      { new: true },
    );
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const updateStatusVoucher = async (data) => {
  try {
    if (!mongoose.isObjectIdOrHexString(data.vouchersid)) {
      throw { status: 400, message: "Mã định danh voucher không hợp lệ!" };
    }
    const countVou = await Vouchers.findById(data.vouchersid);
    if (!countVou) {
      throw { status: 404, message: "Không tìm thấy voucher!" };
    }
    if (
      data.role === "instructor" &&
      countVou.createdBy.toString() !== data.userId.toString()
    ) {
      throw {
        status: 403,
        message: "Bạn không có quyền chỉnh sửa voucher này!",
      };
    }

    if (!countVou.expiryDate || new Date(countVou.expiryDate) < new Date()) {
      throw {
        status: 400,
        message: "Mã đã hết hạn!",
      };
    }
    if (countVou.usedCount > 0 && countVou.usedCount >= countVou.usageLimit) {
      throw {
        status: 400,
        message: "Mã đã hết lượt sử dụng!",
      };
    }
    const result = await Vouchers.findByIdAndUpdate(
      data.vouchersid,
      {
        isActive: data.status,
      },
      { new: true },
    );
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const deleteVoucher = async (data) => {
  try {
    if (!mongoose.isObjectIdOrHexString(data.vouchersid)) {
      throw { status: 400, message: "Mã định danh voucher không hợp lệ!" };
    }
    const countVou = await Vouchers.findById(data.vouchersid);
    if (!countVou) {
      throw { status: 404, message: "Không tìm thấy voucher!" };
    }
    if (
      data.role === "instructor" &&
      countVou.createdBy.toString() !== data.userId.toString()
    ) {
      throw {
        status: 403,
        message: "Bạn không có quyền chỉnh sửa voucher này!",
      };
    }
    const isExpired =
      !countVou.expiryDate || new Date(countVou.expiryDate) < new Date();
    if (countVou.usedCount > 0 && !isExpired) {
      throw { status: 400, message: "không được xóa mã này!" };
    }
    const result = await Vouchers.findByIdAndDelete(data.vouchersid);
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
module.exports = {
  deleteVoucher,
  updateStatusVoucher,
  updateVoucherbyid,
  getVoucherByid,
  CreateVoucher,
  GetVoucherForCouser,
};
