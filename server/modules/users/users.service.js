const dotenv = require("dotenv");
dotenv.config();
const order = require("../payments/Orders");
const errollment = require("../enrollments/Enrollments");
const user = require("./Users");
const classs = require("../classes/Class");
const TeacherRequests = require("./TeacherRequests");
const Users = require("./Users");
const bcrypt = require("bcrypt");
const Class = require("../classes/Class");
const ServiceEmail = require("../../services/email.service");

const GetAllUserByrole = async (data) => {
  try {
    const userList = await user.find().select("-password").lean();
    if (userList.length === 0) {
      throw { status: 404, message: "no users." };
    }
    const result = await Promise.all(
      userList.map(async (item) => {
        const totalcourse = await order.find({ userId: item._id });
        const joid = totalcourse.filter((item) => item.status === "completed");
        return {
          ...item,
          totalcourse: totalcourse.length,
          joid: joid.length,
        };
      }),
    );

    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetUserById = async (data) => {
  try {
    const users = await user.findById(data?.userId).lean();
    const orders = await order.find({ userId: data?.userId }).lean();
    const userInfor = await errollment
      .find({ userId: data?.userId })
      .populate("courseId")
      .select()
      .populate({
        path: "classId",
        populate: [
          {
            path: "courseId",
            select: "title description price thumbnail type",
          },
          { path: "instructorId", select: "name role avatar email" },
        ],
      })
      .lean();

    const finalResult = userInfor.map((item) => ({
      _id: item._id,
      userId: item.userId,

      courseId: item.courseId?._id,
      title: item.courseId?.title,
      description: item.courseId?.description,
      coursePrice: item.courseId?.price,
      thumbnail: item.courseId?.thumbnail,
      level: item.courseId?.level,
      courseType: item.courseId?.type,
      instructor: item.courseId?.instructor,

      classId: item.classId?._id || null,
      className: item.classId?.className || null,
      classDescription: item.classId?.description || null,
      maxStudents: item.classId?.maxStudents || null,
      currentStudents: item.classId?.currentStudents || null,
      startDate: item.classId?.startDate || null,
      endDate: item.classId?.endDate || null,
      meetingLink: item.classId?.meetingLink || null,
      classStatus: item.classId?.status || null,
      classPrice: item.classId?.price || null,

      type: item.type,
      status: item.status,
      enrolledAt: item.enrolledAt,
      completedAt: item.completedAt,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));

    return { finalresult: finalResult || [], user: users, order: orders || [] };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const ChangeStatusByAdmin = async (data) => {
  try {
    const isAdmin = await Users.findOne({
      _id: data.userId,
      role: "admin",
    });
    if (isAdmin) {
      throw {
        status: 404,
        message: "Không thể thay đổi trạng thái với role ADMIN!",
      };
    }
    const upadaterole = await user.findByIdAndUpdate(
      data?.userId,
      { status: data?.status },
      { new: true },
    );

    return upadaterole;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const UpdateroleByAdmin = async (data) => {
  try {
    if (data?.roles === "admin") {
      throw {
        status: 404,
        message: "không thể cập nhật quyền Admin cho tài khoản khác!",
      };
    }
    const isAccadmin = await user.findById(data.userId);
    if (isAccadmin && isAccadmin.role === "admin") {
      throw {
        status: 404,
        message: "không thể cập nhật quyền cho tài khoản quản trị!",
      };
    }

    const upadaterole = await user.findByIdAndUpdate(
      data?.userId,
      { role: data?.roles },
      { new: true },
    );
    return {
      upadaterole: upadaterole,
      message: "Cập nhật quyền mới thành công!",
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetAllStudentByIdClass = async (data) => {
  try {
    if (data?.role !== "admin") {
      const isClassIns = await Class.findOne({
        _id: data?.classId,
        instructorId: data?.user,
      });
      if (!isClassIns) {
        throw {
          status: 404,
          message: "Bạn không phải giáo viên trong lớp này.",
        };
      }
    }

    const student = await errollment
      .find({ classId: data?.classId, type: "live" })
      .populate("userId", "name email avatar status phone")
      .lean();
    const students = student.filter((item) => item.status === "active");
    const studentinactive = student.filter((item) => item.status !== "active");
    const totalStudents = student.length;
    const activeStudents = student.filter(
      (item) => item.status === "active",
    ).length;
    const inactiveStudents = student.filter(
      (item) => item.status !== "active",
    ).length;
    return {
      student: students || [],
      studentinactive: studentinactive || [],
      totalStudents,
      activeStudents,
      inactiveStudents,
      Refectstudent: student.map((item) => item.classId)[0],
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const RemoveStudentinClass = async (data) => {
  try {
    if (data?.role !== "admin") {
      const isClassIns = await Class.findOne({
        _id: data?.classId,
        instructorId: data?.user,
      });
      if (!isClassIns) {
        throw {
          status: 404,
          message: "Bạn không phải giáo viên trong lớp này.",
        };
      }
    }

    const enrollmentforstudent = await errollment.findOneAndUpdate(
      {
        classId: data?.classId,
        userId: data?.studentId,
        type: "live",
      },
      { status: data?.status },
    );

    if (!enrollmentforstudent) {
      throw { status: 404, message: "not found!" };
    }
    await classs.findByIdAndUpdate(
      { _id: enrollmentforstudent.classId, currentStudents: { $gt: 0 } },

      {
        $inc: { currentStudents: -1 },
      },
    );

    return {
      removeinclass: enrollmentforstudent,
      message: "Change status success!",
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const RefectStudentoutclass = async (data) => {
  try {
    if (data?.role !== "admin") {
      const isClassIns = await Class.findOne({
        _id: data?.classId,
        instructorId: data?.user,
      });
      if (!isClassIns) {
        throw {
          status: 404,
          message: "Bạn không phải giáo viên trong lớp này.",
        };
      }
    }
    const enrollmentforstudent = await errollment.findOneAndUpdate(
      {
        classId: data?.classId,
        userId: data?.studentId,
        type: "live",
      },
      { status: data?.status },
    );

    if (!enrollmentforstudent) {
      throw { status: 404, message: "not found!" };
    }
    const classMaxstudent = await classs
      .findById(enrollmentforstudent.classId)
      .select("maxStudents currentStudents")
      .lean();
    await classs.findOneAndUpdate(
      {
        _id: enrollmentforstudent.classId,
        currentStudents: { $lt: classMaxstudent.maxStudents },
      },

      {
        $inc: { currentStudents: 1 },
      },
    );

    return {
      removeinclass: enrollmentforstudent,
      message: "Change status success!",
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const RequestInstructor = async (data) => {
  try {
    const existingRequest = await TeacherRequests.findOne({
      userId: data.userId,
      status: "pending",
    });
    if (existingRequest) {
      throw { status: 400, message: "Bạn đã có đơn đăng ký đang chờ duyệt!" };
    }
    const result = await TeacherRequests.create({
      userId: data.userId,
      specialty: data.specialty,
      opinion: data.opinion,
      proofImage: data.proofImage,
      status: "pending",
    });
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const ResponInstructor = async (data) => {
  try {
    if (data.approved === "approved") {
      const result = await Users.findByIdAndUpdate(data.userId, {
        role: "instructor",
      });
      await TeacherRequests.findOneAndUpdate(
        { _id: data.requestId },
        {
          status: "approved",
        },
      );
      return result;
    }
    return await TeacherRequests.findOneAndUpdate(
      { userId: data.userId },
      {
        status: "rejected",
      },
    );
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetPendingTeacherRequests = async (data) => {
  try {
    const requests = await TeacherRequests.find({ status: "pending" })
      .populate("userId", "name email avatar")
      .lean();
    return requests;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetuserbyId = async (data) => {
  try {
    const userInfor = await Users.findById(data.userId)
      .select("-password")
      .lean();
    return userInfor;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const UpdateProfile = async (data) => {
  try {
    if (!Number(data.phone)) {
      throw { status: 403, message: "Số điện thoại không bao gồm chữ!" };
    }
    const filldata = ["name", "avatar", "phone"];
    const inforuser = {};

    for (const item in data) {
      if (filldata.includes(item) && data[item] !== undefined)
        inforuser[item] = data[item];
    }
    const isUser = await Users.findById(data.userId);
    if (!data.avatar || data.avatar === undefined) {
      inforuser.avatar = isUser.avatar;
    }

    const userUpdate = await Users.findByIdAndUpdate(
      data.userId,
      {
        $set: inforuser,
      },
      { new: true },
    ).select("-password -googleId");
    if (!userUpdate) {
      throw { status: 403, message: "cập nhật thất bại" };
    }
    return userUpdate;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const UpdatePass = async (data) => {
  try {
    const EmailExits = await Users.findById(data.userId);
    if (!EmailExits) {
      throw { status: 403, message: "Tài khoản không tồn tại!" };
    }
    const isPassword = await bcrypt.compare(
      data.currentPassword,
      EmailExits.password,
    );
    if (!isPassword) {
      throw { status: 403, message: "Mật khẩu không đúng!" };
    }
    const hashPass = await bcrypt.hash(
      data.newpassword,
      parseInt(process.env.SALT_ROUNDS),
    );
    await Users.findByIdAndUpdate(data.userId, {
      password: hashPass,
    });
    return true;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const sendEmailremind = async (data) => {
  try {
    const userRemai = await user.findById(data.userId);
    if (!userRemai) {
      throw { status: 404, message: "người dùng không tồn tại!" };
    }
    if (userRemai.emailReminderEnabled === true) {
      const reminderEmail = {
        email: userRemai.email,
        subject: "[Nexora LMS] Hành trình học của bạn vẫn đang chờ",
        html: `
    <div style="font-family: Arial, sans-serif; background:#f8fafc; padding:40px 20px;">
      <div style="max-width:500px; margin:auto; background:#fff; border:1px solid #e2e8f0; border-radius:20px; padding:36px;">
        <div style="text-align:center;">
          <div style="display:inline-block; background:#f97316; color:#fff; font-size:22px; font-weight:bold; width:44px; line-height:44px; border-radius:12px;">N</div>
          <h2 style="color:#0f172a; margin:12px 0 0;">Nexora LMS</h2>
        </div>

        <h3 style="color:#1e293b; text-align:center; margin-top:30px;">
          Cùng tiếp tục hành trình học nhé!
        </h3>

        <p style="color:#475569; font-size:14px; line-height:1.7;">
          Đã hơn 3 ngày kể từ lần gần nhất bạn ghé Nexora. Chỉ cần dành một chút thời gian hôm nay để tiếp tục bài học đang dở, bạn sẽ giữ được nhịp học của mình.
        </p>

        <div style="text-align:center; margin:28px 0;">
          <a href="https://learnova.top/student/learning"
             style="display:inline-block; background:#f97316; color:#fff; text-decoration:none; font-weight:bold; padding:13px 24px; border-radius:12px;">
            Tiếp tục học →
          </a>
        </div>

        <p style="color:#94a3b8; font-size:12px; line-height:1.6; border-top:1px solid #e2e8f0; padding-top:18px;">
          Bạn nhận email này vì đã bật nhắc học. Bạn có thể tắt lời nhắc trong mục “Tiến độ của tôi”.
        </p>
      </div>
    </div>
  `,
      };
      const result = await ServiceEmail(reminderEmail);
      if (result) {
        userRemai.lastReminderAt = new Date();
        userRemai.emailReminderEnabled = false;
        await userRemai.save();
      }

      return result;
    }
  } catch (error) {
    throw error;
  }
};

module.exports = {
  GetAllUserByrole,
  GetUserById,
  ChangeStatusByAdmin,
  UpdateroleByAdmin,
  GetAllStudentByIdClass,
  RemoveStudentinClass,
  RefectStudentoutclass,
  RequestInstructor,
  ResponInstructor,
  GetPendingTeacherRequests,
  GetuserbyId,
  UpdateProfile,
  UpdatePass,
};
