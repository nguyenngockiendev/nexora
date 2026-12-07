require("dotenv").config();
const Courses = require("../courses/Courses");
const order = require("./Orders");
const errollment = require("../enrollments/Enrollments");
const classs = require("../classes/Class");
const crypto = require("crypto");
const Orders = require("./Orders");
const Class = require("../classes/Class");
const Vouchers = require("../vouchers/Vouchers");
const mongoose = require("mongoose");

const getOrderVoucherCodes = (paymentOrder) => [
  ...new Set([
    ...paymentOrder.items.map((item) => item.voucherCode).filter(Boolean),
    paymentOrder.voucherCode,
  ].filter(Boolean)),
];

const closePendingOrder = async (orderId) => {
  return mongoose.connection.transaction(async (session) => {
    const closedOrder = await order.findOneAndUpdate(
      { _id: orderId, status: "pending" },
      { $set: { status: "failed" } },
      { new: true, session },
    );
    if (!closedOrder) return null;
    for (const code of getOrderVoucherCodes(closedOrder)) {
      await Vouchers.updateOne(
        { code, usedCount: { $gt: 0 } },
        { $inc: { usedCount: -1 } },
        { session },
      );
    }
    return closedOrder;
  });
};

const expirePendingOrders = async () => {
  const deadline = new Date(Date.now() - 15 * 60 * 1000);
  const expiredOrders = await order.find({
    status: "pending",
    $or: [
      { paymentStartedAt: { $lte: deadline } },
      { paymentStartedAt: null, createdAt: { $lte: deadline } },
    ],
  }).select("_id");
  for (const expiredOrder of expiredOrders) {
    await closePendingOrder(expiredOrder._id);
  }
};

const checkVoucherPreview = async (data) => {
  try {
    await expirePendingOrders();
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw { status: 400, message: "Giỏ hàng phải có ít nhất một khóa học!" };
    }

    for (const item of data.items) {
      const courseId = item?.courseId?._id || item?.courseId || item?._id;
      if (
        !mongoose.isObjectIdOrHexString(courseId) ||
        (item?.classId != null && !mongoose.isObjectIdOrHexString(item.classId))
      ) {
        throw { status: 400, message: "Mã khóa học hoặc mã lớp không hợp lệ!" };
      }
      if (item?.voucherCode != null && typeof item.voucherCode !== "string") {
        throw { status: 400, message: "Mã giảm giá không hợp lệ!" };
      }
    }
    const codes = data.items
      .map((item) => item.voucherCode?.trim().toUpperCase())
      .filter(Boolean);
    if (new Set(codes).size !== codes.length) {
      throw {
        status: 400,
        message: "Mỗi mã giảm giá chỉ được dùng cho một khóa học trong đơn!",
      };
    }
    const vouchers = codes.length
      ? await Vouchers.find({ code: { $in: codes }, isActive: true })
      : [];
    const previewItems = [];
    let finalTotal = 0;
    let voucherDiscount = 0;
    for (const item of data.items) {
      const currentCourseId =
        item?.courseId?._id || item?.courseId || item?._id;
      const course = await Courses.findById(currentCourseId);
      if (!course) {
        throw { status: 404, message: "Không tìm thấy khóa học!" };
      }
      if (course.status !== "active") {
        throw { status: 409, message: "Khóa học hiện không mở bán!" };
      }
      if (item.type !== course.type) {
        throw {
          status: 400,
          message: "Loại khóa học không khớp. Vui lòng tải lại giỏ hàng!",
        };
      }

      let finalPrice = course.price;
      if (course.type === "live") {
        if (!item.classId) {
          throw {
            status: 400,
            message: "Bạn cần chọn lớp để đăng ký khóa học trực tuyến!",
          };
        }
        const PriceClas = await Class.findById(item.classId);
        if (!PriceClas) {
          throw { status: 404, message: "Không tìm thấy lớp học!" };
        }
        if (String(PriceClas.courseId) !== String(course._id)) {
          throw {
            status: 400,
            message: "Lớp học không thuộc khóa học đã chọn!",
          };
        }
        if (PriceClas.isLocked) {
          throw { status: 409, message: "Lớp học đang bị khóa!" };
        }
        if (PriceClas.status !== "open") {
          throw {
            status: 409,
            message: "Lớp học không còn nhận đăng ký mới!",
          };
        }
        const registerDeadline = new Date(PriceClas.registerDeadline).getTime();
        if (!PriceClas.registerDeadline || !Number.isFinite(registerDeadline)) {
          throw { status: 400, message: "Hạn đăng ký lớp học không hợp lệ!" };
        }
        if (registerDeadline <= Date.now()) {
          throw { status: 409, message: "Lớp học đã hết hạn đăng ký!" };
        }
        if (
          !Number.isInteger(PriceClas.currentStudents) ||
          !Number.isInteger(PriceClas.maxStudents) ||
          PriceClas.currentStudents < 0 ||
          PriceClas.maxStudents < 1
        ) {
          throw { status: 400, message: "Sĩ số lớp học không hợp lệ!" };
        }
        if (PriceClas.currentStudents >= PriceClas.maxStudents) {
          throw { status: 409, message: "Lớp học đã đủ số lượng học viên!" };
        }
        finalPrice = PriceClas.price;
      } else if (item.classId != null) {
        throw {
          status: 400,
          message: "Khóa học này không áp dụng đăng ký theo lớp!",
        };
      }

      if (!Number.isFinite(finalPrice) || finalPrice < 0) {
        throw {
          status: 400,
          message: "Giá khóa học hoặc lớp học không hợp lệ!",
        };
      }

      const code = item.voucherCode?.trim().toUpperCase() || null;
      let itemDiscount = 0;
      if (code) {
        if (finalPrice === 0) {
          throw {
            status: 400,
            message: "Khóa học miễn phí không cần mã giảm giá!",
          };
        }
        const voucher = vouchers.find((entry) => entry.code === code);
        if (!voucher) {
          throw {
            status: 400,
            message: `Mã ${code} không tồn tại hoặc đã bị vô hiệu hóa!`,
          };
        }
        if (!voucher.expiryDate || new Date(voucher.expiryDate) <= new Date()) {
          throw { status: 400, message: `Mã ${code} đã hết hạn sử dụng!` };
        }
        if (voucher.usageLimit > 0 && voucher.usedCount >= voucher.usageLimit) {
          throw { status: 400, message: `Mã ${code} đã hết lượt sử dụng!` };
        }
        if (voucher.usedBy?.some((id) => String(id) === String(data.userId))) {
          throw { status: 400, message: `Bạn đã sử dụng mã ${code} rồi!` };
        }
        const isApplicable =
          voucher.applicableCourses.length === 0 ||
          voucher.applicableCourses.some(
            (id) => String(id) === String(course._id),
          );
        if (!isApplicable) {
          throw {
            status: 400,
            message: `Mã ${code} không áp dụng cho khóa học này!`,
          };
        }
        if (
          !Number.isFinite(voucher.discountValue) ||
          voucher.discountValue < 0
        ) {
          throw { status: 400, message: `Giá trị mã ${code} không hợp lệ!` };
        }
        if (voucher.discountType === "percentage") {
          itemDiscount = Math.min(
            finalPrice,
            Math.round((finalPrice * voucher.discountValue) / 100),
          );
        } else if (voucher.discountType === "fixed") {
          itemDiscount = Math.min(finalPrice, voucher.discountValue);
        } else {
          throw { status: 400, message: `Loại mã ${code} không hợp lệ!` };
        }
      }

      finalTotal += finalPrice;
      voucherDiscount += itemDiscount;
      previewItems.push({
        courseId: course._id,
        classId: item.classId || null,
        originalPrice: finalPrice,
        voucherCode: code,
        discountAmount: itemDiscount,
        finalPrice: finalPrice - itemDiscount,
      });
    }

    return {
      items: previewItems,
      originalPrice: finalTotal,
      discountAmount: voucherDiscount,
      finalPrice: finalTotal - voucherDiscount,
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const paymemtCourese = async (data) => {
  try {
    await expirePendingOrders();
    if (!Array.isArray(data.items) || data.items.length === 0) {
      throw { status: 400, message: "Giỏ hàng phải có ít nhất một khóa học!" };
    }
    for (const item of data.items) {
      if (
        !mongoose.isObjectIdOrHexString(item?.courseId) ||
        (item?.classId != null && !mongoose.isObjectIdOrHexString(item.classId))
      ) {
        throw { status: 400, message: "Mã khóa học hoặc mã lớp không hợp lệ!" };
      }
      if (!["free", "recorded", "live"].includes(item.type)) {
        throw { status: 400, message: "Loại khóa học không hợp lệ!" };
      }
      if (item.voucherCode != null && typeof item.voucherCode !== "string") {
        throw { status: 400, message: "Mã giảm giá không hợp lệ!" };
      }
    }
    if (data.codevoucher != null && typeof data.codevoucher !== "string") {
      throw { status: 400, message: "Mã giảm giá không hợp lệ!" };
    }
    if (data.codevoucher?.trim() && data.items.length !== 1) {
      throw { status: 400, message: "Hãy chọn mã riêng cho từng khóa học!" };
    }
    if (data.codevoucher?.trim() && data.items[0].voucherCode?.trim()) {
      throw { status: 400, message: "Chỉ chọn một mã cho mỗi khóa học!" };
    }
    const codes = data.items
      .map(
        (item) =>
          item.voucherCode?.trim().toUpperCase() ||
          data.codevoucher?.trim().toUpperCase(),
      )
      .filter(Boolean);
    if (new Set(codes).size !== codes.length) {
      throw {
        status: 400,
        message: "Mỗi mã giảm giá chỉ được dùng cho một khóa học trong đơn!",
      };
    }
    const vouchers = codes.length
      ? await Vouchers.find({ code: { $in: codes }, isActive: true })
      : [];
    for (const code of codes) {
      const pendingVoucherOrder = await order.findOne({
        userId: data.userId,
        status: "pending",
        $or: [{ "items.voucherCode": code }, { voucherCode: code }],
      });
      if (pendingVoucherOrder) {
        throw {
          status: 409,
          message: `Mã ${code} đang được dùng trong đơn chờ thanh toán. Hãy hủy đơn đó trước!`,
        };
      }
    }
    for (const item of data.items) {
      const exitorder = await order.findOne({
        userId: data.userId,
        "items.courseId": item.courseId,
        status: "pending",
      });
      if (exitorder) {
        const isExpired =
          Date.now() -
            new Date(
              exitorder.paymentStartedAt || exitorder.createdAt,
            ).getTime() >
          15 * 60 * 1000;
        if (isExpired) {
          await closePendingOrder(exitorder._id);
        } else {
          throw {
            status: 409,
            message:
              "Khóa học này đang có đơn hàng chờ thanh toán, vui lòng thanh toán hoặc hủy đơn cũ!",
          };
        }
      }
    }

    for (const item of data.items) {
      const erollment = await errollment
        .findOne({
          userId: data.userId,
          courseId: item.courseId,
          classId: item.classId,
        })
        .populate("courseId", "title")
        .lean();
      if (erollment) {
        throw {
          status: 409,
          message: `Khóa học ${erollment.courseId?.title || "này"} bạn đã mua!`,
        };
      }
    }

    let newItems = [];
    let finalTotal = 0;
    let voucherDiscount = 0;

    for (const item of data.items) {
      const course = await Courses.findById(item.courseId);
      if (!course) {
        throw { status: 404, message: "Không tìm thấy khóa học!" };
      }
      if (course.status !== "active") {
        throw { status: 409, message: "Khóa học hiện không mở bán!" };
      }
      if (item.type !== course.type) {
        throw {
          status: 400,
          message: "Loại khóa học không khớp. Vui lòng tải lại giỏ hàng!",
        };
      }

      let finalPrice = course.price;
      if (course.type === "live") {
        if (!item.classId) {
          throw {
            status: 400,
            message: "Bạn cần chọn lớp để đăng ký khóa học trực tuyến!",
          };
        }
        const PriceClas = await Class.findById(item.classId);
        if (!PriceClas) {
          throw { status: 404, message: "Không tìm thấy lớp học!" };
        }
        if (String(PriceClas.courseId) !== String(course._id)) {
          throw {
            status: 400,
            message: "Lớp học không thuộc khóa học đã chọn!",
          };
        }
        if (PriceClas.isLocked) {
          throw { status: 409, message: "Lớp học đang bị khóa!" };
        }
        if (PriceClas.status !== "open") {
          throw {
            status: 409,
            message: "Lớp học không còn nhận đăng ký mới!",
          };
        }
        const registerDeadline = new Date(PriceClas.registerDeadline).getTime();
        if (!PriceClas.registerDeadline || !Number.isFinite(registerDeadline)) {
          throw { status: 400, message: "Hạn đăng ký lớp học không hợp lệ!" };
        }
        if (registerDeadline <= Date.now()) {
          throw { status: 409, message: "Lớp học đã hết hạn đăng ký!" };
        }
        if (
          !Number.isInteger(PriceClas.currentStudents) ||
          !Number.isInteger(PriceClas.maxStudents) ||
          PriceClas.currentStudents < 0 ||
          PriceClas.maxStudents < 1
        ) {
          throw { status: 400, message: "Sĩ số lớp học không hợp lệ!" };
        }
        if (PriceClas.currentStudents >= PriceClas.maxStudents) {
          throw { status: 409, message: "Lớp học đã đủ số lượng học viên!" };
        }
        finalPrice = PriceClas.price;
      } else if (item.classId != null) {
        throw {
          status: 400,
          message: "Khóa học này không áp dụng đăng ký theo lớp!",
        };
      }

      if (!Number.isFinite(finalPrice) || finalPrice < 0) {
        throw {
          status: 400,
          message: "Giá khóa học hoặc lớp học không hợp lệ!",
        };
      }

      const code =
        item.voucherCode?.trim().toUpperCase() ||
        data.codevoucher?.trim().toUpperCase() ||
        null;
      const voucher = code
        ? vouchers.find((entry) => entry.code === code)
        : null;

      if (code && finalPrice === 0) {
        throw {
          status: 400,
          message: "Khóa học miễn phí không cần mã giảm giá!",
        };
      }
      if (code && !voucher) {
        throw {
          status: 400,
          message: "Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa!",
        };
      }
      if (voucher) {
        if (voucher.expiryDate && new Date(voucher.expiryDate) <= new Date()) {
          throw { status: 400, message: "Mã giảm giá đã hết hạn sử dụng!" };
        }

        if (voucher.usageLimit > 0 && voucher.usedCount >= voucher.usageLimit) {
          throw { status: 400, message: "Mã giảm giá đã hết lượt sử dụng!" };
        }

        if (
          voucher.usedBy &&
          voucher.usedBy.some((id) => id.toString() === data.userId.toString())
        ) {
          throw {
            status: 400,
            message: "Bạn đã từng sử dụng mã giảm giá này rồi!",
          };
        }
      }

      let itemDiscount = 0;
      if (voucher) {
        const isDiscount =
          voucher.applicableCourses.length === 0 ||
          voucher.applicableCourses.some(
            (id) => id.toString() === item.courseId.toString(),
          );
        if (!isDiscount) {
          throw {
            status: 400,
            message: `Mã ${code} không áp dụng cho khóa học này!`,
          };
        }
        if (
          !Number.isFinite(voucher.discountValue) ||
          voucher.discountValue < 0
        ) {
          throw { status: 400, message: `Giá trị mã ${code} không hợp lệ!` };
        }
        if (voucher.discountType === "percentage") {
          itemDiscount = Math.min(
            finalPrice,
            Math.round((finalPrice * voucher.discountValue) / 100),
          );
        } else if (voucher.discountType === "fixed") {
          itemDiscount = Math.min(finalPrice, voucher.discountValue);
        } else {
          throw { status: 400, message: `Loại mã ${code} không hợp lệ!` };
        }
      }

      voucherDiscount += itemDiscount;
      finalTotal += finalPrice;

      newItems.push({
        courseId: course._id,
        classId: item.classId || null,
        type: course.type,
        price: finalPrice,
        voucherCode: code,
        discountAmount: itemDiscount,
      });
    }

    const paymentCode = crypto.randomBytes(6).toString("hex").toUpperCase();
    const originalPrice = Math.max(0, finalTotal - voucherDiscount);
    const orderData = {
      userId: data.userId,
      Totalprice: originalPrice,
      items: newItems,
      status: originalPrice > 0 ? "pending" : "completed",
      paymentMethod:
        originalPrice > 0 ? "QR" : codes.length ? "VOUCHER" : "FREE",
      paymentCode: paymentCode,
      paymentStartedAt: new Date(),
      discountAmount: voucherDiscount,
      originalPrice: finalTotal,
      voucherCode: data.codevoucher?.trim().toUpperCase() || null,
    };
    const newOrder = await mongoose.connection.transaction(async (session) => {
      for (const code of codes) {
        const voucher = vouchers.find((item) => item.code === code);
        const filter = {
          code,
          isActive: true,
          expiryDate: { $gt: new Date() },
          usedBy: { $ne: data.userId },
        };
        if (voucher.usageLimit > 0) {
          filter.usedCount = { $lt: voucher.usageLimit };
        }
        const reservedVoucher = await Vouchers.findOneAndUpdate(
          filter,
          { $inc: { usedCount: 1 } },
          { session },
        );
        if (!reservedVoucher) {
          throw { status: 409, message: `Mã ${code} không còn lượt sử dụng!` };
        }
      }
      const [createdOrder] = await order.create([orderData], { session });
      if (originalPrice === 0) {
        for (const item of createdOrder.items) {
          await errollment.create(
            [
              {
                userId: data.userId,
                courseId: item.courseId,
                classId: item?.classId || null,
                type: item?.type,
                status: "active",
              },
            ],
            { session },
          );
          if (item?.type === "live") {
            await classs.updateOne(
              { _id: item?.classId, courseId: item?.courseId },
              { $inc: { currentStudents: 1 } },
              { session },
            );
          }
        }
        for (const code of codes) {
          await Vouchers.updateOne(
            { code },
            { $addToSet: { usedBy: data.userId } },
            { session },
          );
        }
      }
      return createdOrder;
    });
    if (originalPrice === 0) {
      return { isFree: true, message: "Kích hoạt khóa học thành công!" };
    }
    return newOrder;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const createSepayPaymentUrl = async (data) => {
  try {
    const bank = process.env.SEPAY_BANK_NAME;
    const acc = process.env.SEPAY_ACC_NUMBER;
    const amount = Number(data.Totalprice ?? data.price ?? 0);
    const holder = process.env.SEPAY_ACC_NAME;

    const des = `SEVQR_${data.paymentCode}`;
    const qrUrl = `https://qr.sepay.vn/img?acc=${acc}&bank=${bank}&amount=${amount}&holder=${holder}&des=${des}&template=compact&showinfo=true`;
    return qrUrl;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const updateorder = async (data) => {
  try {
    const rawCode = (data.content || "").split("SEVQR")[1] || "";
    const sepaycontent = rawCode.replace(/^_+/, "").trim();

    const orderpayment = await order.findOne({ paymentCode: sepaycontent });
    if (!orderpayment) {
      throw {
        status: 404,
        message: "Không tìm thấy đơn hàng tương ứng với mã thanh toán!",
      };
    }
    if (orderpayment.status === "completed") {
      return {
        message: "Đơn hàng đã được xử lý trước đó!",
      };
    }
    if (orderpayment.status !== "pending") {
      throw { status: 409, message: "Đơn hàng không còn chờ thanh toán!" };
    }
    const isExpired =
      Date.now() -
        new Date(
          orderpayment.paymentStartedAt || orderpayment.createdAt,
        ).getTime() >
      15 * 60 * 1000;
    if (isExpired && orderpayment.status === "pending") {
      await closePendingOrder(orderpayment._id);
      throw {
        status: 400,
        message: "Đơn hàng đã hết hạn thanh toán (quá 15 phút)!",
      };
    }

    if (data.transferType === "in") {
      if (Number(data?.transferAmount) === Number(orderpayment?.Totalprice)) {
        await mongoose.connection.transaction(async (session) => {
          const paidOrder = await order.findOneAndUpdate(
            { _id: orderpayment._id, status: "pending" },
            { $set: { status: "completed" } },
            { new: true, session },
          );
          if (!paidOrder) {
            throw { status: 409, message: "Đơn hàng không còn chờ thanh toán!" };
          }
          for (const item of paidOrder.items) {
            await errollment.create(
              [
                {
                  userId: paidOrder.userId,
                  courseId: item.courseId,
                  classId: item?.classId || null,
                  type: item?.type,
                  status: "active",
                },
              ],
              { session },
            );

            if (item?.type === "live") {
              await classs.updateOne(
                {
                  _id: item?.classId,
                  courseId: item?.courseId,
                },
                { $inc: { currentStudents: 1 } },
                { session },
              );
            }
          }
          for (const code of getOrderVoucherCodes(paidOrder)) {
            await Vouchers.findOneAndUpdate(
              { code },
              {
                $addToSet: { usedBy: paidOrder.userId },
              },
              { session },
            );
          }
        });

        return {
          paid: true,
          userId: orderpayment.userId,
          paymentCode: orderpayment.paymentCode,
          message: "Thanh toán thành công!",
        };
      }
    } else {
      await closePendingOrder(orderpayment._id);
      return { message: "Thanh toán thất bại!" };
    }
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const ResumePayment = async (data) => {
  try {
    if (!mongoose.isObjectIdOrHexString(data.orderId)) {
      throw { status: 400, message: "Mã đơn hàng không hợp lệ!" };
    }
    const ExitsOrder = await Orders.findById(data.orderId);

    if (!ExitsOrder) {
      throw { status: 404, message: "không tìm thấy đơn hàng này!" };
    }
    if (ExitsOrder.userId.toString() !== data.userId.toString()) {
      throw {
        status: 403,
        message: "Bạn không có quyền thanh toán đơn hàng này!",
      };
    }
    if (ExitsOrder.status === "completed") {
      throw { status: 400, message: "Đơn hàng này đã thanh toán!" };
    }
    if (ExitsOrder.status !== "pending") {
      throw { status: 409, message: "Đơn hàng này không còn chờ thanh toán!" };
    }
    const deadline =
      new Date(ExitsOrder.paymentStartedAt || ExitsOrder.createdAt).getTime() +
      15 * 60 * 1000;
    if (Date.now() >= deadline) {
      await closePendingOrder(ExitsOrder._id);
      return { action: "RECHECKOUT_REQUIRED", orderId: ExitsOrder._id };
    }
    if (Date.now() >= deadline - 60 * 1000) {
      return {
        action: "AWAITING_CONFIRMATION",
        paymentExpiresAt: new Date(deadline).toISOString(),
      };
    }

    const Resumepayment = await createSepayPaymentUrl(ExitsOrder);
    const startedAt = new Date(
      ExitsOrder.paymentStartedAt || ExitsOrder.createdAt,
    ).getTime();
    return {
      url: Resumepayment,
      qrExpiresAt: new Date(startedAt + 14 * 60 * 1000).toISOString(),
      paymentExpiresAt: new Date(startedAt + 15 * 60 * 1000).toISOString(),
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const DeleteOrder = async (data) => {
  try {
    if (!mongoose.isObjectIdOrHexString(data.orderId)) {
      throw { status: 400, message: "Mã đơn hàng không hợp lệ!" };
    }
    const isExitOrder = await Orders.findOne({
      _id: data.orderId,
      userId: data.userId,
    });
    if (!isExitOrder) {
      throw { status: 404, message: "Không phải đơn hàng của bạn!" };
    }
    if (isExitOrder.status !== "pending") {
      throw {
        status: 409,
        message: "Chỉ có thể hủy đơn hàng đang chờ thanh toán!",
      };
    }
    const result = await closePendingOrder(data.orderId);

    if (!result) {
      throw { status: 409, message: "Trạng thái đơn hàng đã thay đổi!" };
    }
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const GethhistorysForAdmin = async (data) => {
  try {
    const OrderHistory = await Orders.find()
      .populate("userId", "name email avatar")
      .populate({
        path: "items.courseId",
        select: "title thumbnail price",
        populate: {
          path: "instructor",
          select: "name",
        },
      })
      .populate({
        path: "items.classId",
        select: "className price",

        populate: [
          {
            path: "instructorId",
            select: "name",
          },
          {
            path: "courseId",
            select: "title thumbnail  ",
          },
        ],
      })
      .sort({
        createdAt: -1,
      })
      .lean();

    const totalPurchases = OrderHistory.reduce(
      (sum, order) => {
        if (order.status === "completed") {
          sum.completed += Number(order.Totalprice);
        }
        if (order.status === "failed") {
          sum.failed += Number(order.Totalprice);
        }

        if (order.status === "pending") {
          sum.pending += Number(order.Totalprice);
        }
        return sum;
      },
      {
        failed: 0,
        completed: 0,
        pending: 0,
      },
    );
    let TotalComplete = 0;
    let TotalFalse = 0;
    let TotalPending = 0;

    OrderHistory.filter((e) => {
      if (e.status === "completed") {
        TotalComplete++;
      }
      if (e.status === "pending") {
        TotalPending++;
      }
      if (e.status === "failed") {
        TotalFalse++;
      }
    });
    const finalResultTotal = {
      totalPurchasesComplete: totalPurchases.completed,
      totalPurchasesfalse: totalPurchases.failed,
      totalPurchasespending: totalPurchases.pending,
      totalCoursesCount: OrderHistory.length,
      recentPayment: OrderHistory[0],
      TotalComplete: TotalComplete,
      TotalFalse: TotalFalse,
      TotalPending: TotalPending,
      OrderHistory: OrderHistory,
    };

    return finalResultTotal;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

module.exports = {
  paymemtCourese,
  checkVoucherPreview,
  updateorder,
  ResumePayment,
  DeleteOrder,
  expirePendingOrders,
  GethhistorysForAdmin,
  createSepayPaymentUrl,
};
