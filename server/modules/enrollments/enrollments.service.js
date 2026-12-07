const { requireClassAccess } = require("../lessons/class-lesson-access");
const Courses = require("../courses/Courses");
const Lessons = require("../lessons/Lessons");
const order = require("../payments/Orders");
const errollment = require("./Enrollments");
const user = require("../users/Users");
const ProcessLession = require("../progress/ProcessLessons");
const Message = require("../classes/ClassMessages");
const Orders = require("../payments/Orders");
const Rating = require("../ratings/Ratings");
const { AttachLessonQuizzes } = require("../lessons/lessons.service");

const GetorderByUserId = async (data) => {
  try {
    const result = await errollment
      .find({ userId: data?.userId })
      .select("-_id type createdAt status completedAt enrolledAt")
      .populate({
        path: "courseId",
        match: { status: "active" },
      })
      .populate({
        path: "classId",
        match: { isLocked: false },
      })
      .lean();
    if (!result || result.length === 0) {
      throw {
        status: 404,
        message: "Bạn chưa đăng ký khóa học nào! Vui lòng khám phá và đăng ký các khóa học mới.",
      };
    }

    const resultInstructorNam = await Promise.all(
      result.map(async (item) => {
        const intructorName = await user
          .findById(item?.courseId?.instructor)
          .select("name -_id avatar email")
          .lean();
        const numberStudy = item.type === "live"
          ? []
          : await Lessons.find({ courseId: item.courseId, classId: null });

        const completeds = await ProcessLession.find({
          userId: data.userId,
          courseId: item.courseId,
          lessonId: { $in: numberStudy.map((lesson) => lesson._id) },
          completed: true,
        }).populate("lessonId");

        const process = numberStudy.length > 0
          ? Math.round((completeds.length / numberStudy.length) * 100)
          : 0;

        const validCompleteds = completeds.filter((c) => c.lessonId);

        const sortedLessons = [...numberStudy].sort(
          (a, b) => a.order - b.order,
        );

        const completedLessonIds = new Set(
          validCompleteds.map((c) => c.lessonId._id.toString()),
        );

        const nextLesson = sortedLessons.find(
          (lesson) => !completedLessonIds.has(lesson._id.toString()),
        );

        const courseRatings = await Rating.find({ courseId: item.courseId }).lean();
        const avgRating = courseRatings.length > 0
          ? (courseRatings.reduce((sum, r) => sum + (r.rating || r.instructorRating || 5), 0) / courseRatings.length).toFixed(1)
          : 5.0;

        return {
          ...item,
          instructor: intructorName,
          numberStudy: numberStudy,
          completed: completeds,
          process: process,
          nextLesson: nextLesson || null,
          rating: Number(avgRating),
          ratingCount: courseRatings.length,
        };
      }),
    );

    return resultInstructorNam;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const CheckEnrollment = async (data) => {
  try {
    if (data.classId) {
      await requireClassAccess(data.classId, data.courseId, data.userId);
      const lessons = await Lessons.find({ courseId: data.courseId, classId: data.classId, isLocked: false }).sort({ order: 1, _id: 1 }).lean();
      return AttachLessonQuizzes(lessons);
    }
    const result = await errollment
      .findOne({ userId: data?.userId, courseId: data?.courseId, classId: null, status: { $in: ["active", "completed"] } })
      .lean();
    if (!result) {
      throw { status: 404, message: "Bạn chưa tham gia khóa học này!" };
    }
    const fullLesons = await Lessons.find({ courseId: data?.courseId, classId: null }).sort({ order: 1, _id: 1 }).lean();
    return await AttachLessonQuizzes(fullLesons);
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const OrderHistory = async (data) => {
  try {
    const { expirePendingOrders } = require("../payments/payments.service");
    await expirePendingOrders();
    const result = await Orders.find({ userId: data.userId })
      .populate({
        path: "items.courseId",
        select: "title price thumbnail type instructor",
        populate: { path: "instructor", select: "name" },
      })
      .populate("items.classId", "className schedule")
      .lean();
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const ActionOrder = async (data) => {
  try {
  } catch (error) {
    console.log(error);
    throw error;
  }
};
module.exports = {
  GetorderByUserId,
  CheckEnrollment,
  OrderHistory,
  ActionOrder,
};
