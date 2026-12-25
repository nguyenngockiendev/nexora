const Courses = require("./Courses");
const mongoose = require("mongoose");
const syncCourseEmbedding = require("../../services/Embedding");
const embeddingFields = ["title", "description", "level", "type"];
const Lessons = require("../lessons/Lessons");
const classs = require("../classes/Class");
const Rating = require("../ratings/Ratings");
const Enrollments = require("../enrollments/Enrollments");

const GetAllCourses = async (data) => {
  try {
    const userId = new mongoose.Types.ObjectId(data.userId);
    return await Courses.aggregate([
      { $match: { instructor: userId } },
      {
        $lookup: {
          from: "users",
          localField: "instructor",
          foreignField: "_id",
          as: "instructorInfo",
        },
      },
      {
        $lookup: {
          from: "classes",
          localField: "_id",
          foreignField: "courseId",
          as: "classes",
        },
      },
      {
        $lookup: {
          from: "ratings",
          localField: "_id",
          foreignField: "courseId",
          as: "ratings",
        },
      },
      {
        $addFields: {
          ratingScores: {
            $map: {
              input: "$ratings",
              as: "item",
              in: {
                $switch: {
                  branches: [
                    {
                      case: { $ne: [{ $ifNull: ["$$item.rating", 0] }, 0] },
                      then: "$$item.rating",
                    },
                    {
                      case: {
                        $ne: [{ $ifNull: ["$$item.instructorRating", 0] }, 0],
                      },
                      then: "$$item.instructorRating",
                    },
                  ],
                  default: 5,
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          instructor: { $arrayElemAt: ["$instructorInfo.name", 0] },
          numberClass: { $size: "$classes" },
          Rattingleng: { $size: "$ratings" },
          rattingforcoure: {
            $round: [{ $ifNull: [{ $avg: "$ratingScores" }, 5] }, 1],
          },
        },
      },
      {
        $project: {
          instructorInfo: 0,
          classes: 0,
          ratings: 0,
          ratingScores: 0,
          embedding: 0,
        },
      },
    ]);
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetCourses = async (data) => {
  try {
    const userId = new mongoose.Types.ObjectId(data.userId);
    const result = await Courses.aggregate([
      { $match: { instructor: { $ne: userId } } },
      {
        $lookup: {
          from: "users",
          localField: "instructor",
          foreignField: "_id",
          pipeline: [{ $project: { name: 1 } }],
          as: "instructorUser",
        },
      },
      {
        $lookup: {
          from: "classes",
          let: { courseId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$courseId", "$$courseId"] } } },
            { $count: "count" },
          ],
          as: "classSummary",
        },
      },
      {
        $lookup: {
          from: "ratings",
          let: { courseId: "$_id" },
          pipeline: [
            { $match: { $expr: { $eq: ["$courseId", "$$courseId"] } } },
            {
              $project: {
                score: {
                  $let: {
                    vars: {
                      rating: { $ifNull: ["$rating", 0] },
                      instructorRating: { $ifNull: ["$instructorRating", 0] },
                    },
                    in: {
                      $cond: [
                        { $ne: ["$$rating", 0] },
                        "$$rating",
                        {
                          $cond: [
                            { $ne: ["$$instructorRating", 0] },
                            "$$instructorRating",
                            5,
                          ],
                        },
                      ],
                    },
                  },
                },
              },
            },
            {
              $group: {
                _id: null,
                count: { $sum: 1 },
                average: { $avg: "$score" },
              },
            },
          ],
          as: "ratingSummary",
        },
      },
      {
        $lookup: {
          from: "enrollments",
          let: { courseId: "$_id" },
          pipeline: [
            {
              $match: {
                userId,
                status: "active",
                $expr: { $eq: ["$courseId", "$$courseId"] },
              },
            },
            { $project: { classId: 1, type: 1 } },
          ],
          as: "myEnrollments",
        },
      },
      {
        $addFields: {
          instructor: { $arrayElemAt: ["$instructorUser.name", 0] },
          numberClass: {
            $ifNull: [{ $arrayElemAt: ["$classSummary.count", 0] }, 0],
          },
          Rattingleng: {
            $ifNull: [{ $arrayElemAt: ["$ratingSummary.count", 0] }, 0],
          },
          rattingforcoure: {
            $round: [
              {
                $ifNull: [{ $arrayElemAt: ["$ratingSummary.average", 0] }, 5],
              },
              1,
            ],
          },
          isClass: {
            $map: {
              input: {
                $filter: {
                  input: "$myEnrollments",
                  as: "enrollment",
                  cond: { $ne: ["$$enrollment.classId", null] },
                },
              },
              as: "enrollment",
              in: { $toString: "$$enrollment.classId" },
            },
          },
          isRecode: { $in: ["recorded", "$myEnrollments.type"] },
        },
      },
      {
        $project: {
          embedding: 0,
          instructorUser: 0,
          classSummary: 0,
          ratingSummary: 0,
          myEnrollments: 0,
        },
      },
    ]);

    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const CreatenewCourses = async (data) => {
  try {
    for (const item in data) {
      if (
        data[item] === "" ||
        data[item] === undefined ||
        data[item] === null
      ) {
        throw {
          status: 400,
          message: `Nhập thiếu thông tin ${item},hãy nhập đầy đủ thông tin khóa học!`,
        };
      }
    }
    const price = Number(data.price);
    if (!Number.isFinite(price)) {
      throw { status: 403, message: "Giá khóa học sai định dạng!" };
    }
    if (price < 0) {
      throw { status: 403, message: "Giá khóa học không được < 0!" };
    }

    const newCourses = new Courses({
      title: data.title,
      description: data.description,
      price,
      level: data.level,
      type: data.type,
      thumbnail: data.thumbnail,
      instructor: data.instructor,
    });
    await newCourses.validate();
    newCourses.embedding = await syncCourseEmbedding(
      newCourses,
      "course_document",
    );
    newCourses.embeddingModel = "gemini-embedding-2";
    await newCourses.save();

    return { message: " Tạo khóa học thành công!", result: newCourses };
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const EditCourse = async (data) => {
  try {
    const filter = { _id: data.courseId, instructor: data.userId };
    const course = await Courses.findOne(filter);
    if (!course)
      throw { status: 404, message: "Không tìm thấy khóa học của bạn." };

    const updatecourse = {};
    let needEmbedding = false;
    for (const field of embeddingFields) {
      if (data[field] === undefined) continue;
      const value =
        typeof data[field] === "string" ? data[field].trim() : data[field];
      if (value !== course[field]) {
        updatecourse[field] = value;
        needEmbedding = true;
      }
    }
    if (data.price !== undefined) updatecourse.price = data.price;
    if (data.thumbnail) updatecourse.thumbnail = data.thumbnail;

    if (needEmbedding) {
      for (const field of embeddingFields) filter[field] = course[field];
      course.set(updatecourse);
      await course.validate();
      const lessons = await Lessons.find({
        courseId: course._id,
        classId: null,
      })
        .select("title content order")
        .lean();
      updatecourse.embedding = await syncCourseEmbedding(
        course,
        "course_document",
        lessons,
      );
      updatecourse.embeddingModel = "gemini-embedding-2";
    }
    const result = await Courses.findOneAndUpdate(
      filter,
      { $set: updatecourse },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );
    if (!result) {
      throw {
        status: 409,
        message: "Khóa học đã thay đổi. Hãy tải lại trước khi lưu.",
      };
    }
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetLessonById = async (data) => {
  try {
    if (!["instructor", "admin"].includes(data?.role)) {
      throw { status: 403, message: "Bạn không có quyền xem giáo trình này." };
    }
    const ownsCourse = await Courses.exists({
      _id: data.id,
      instructor: data.instructor,
    });
    if (!ownsCourse) {
      throw { status: 403, message: "Bạn không có quyền xem giáo trình này." };
    }
    return Lessons.find({ classId: null, courseId: data.id });
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const GetDetailsCourse = async (data) => {
  try {
    const list = await Courses.findById(data.courseId)
      .populate("instructor", "-password")
      .lean();
    if (!list) {
      throw { status: 404, message: "Khóa học không tồn tại!" };
    }
    const lessionbycou = await Lessons.find({
      classId: null,
      courseId: list._id,
    }).lean();
    const isEnroillment = await Enrollments.find({
      userId: data.userId,
      courseId: list._id,
      status: "active",
    });
    const isRecode = isEnroillment.some((item) => item.type === "recorded");
    const canViewLessons =
      isRecode ||
      data.role === "admin" ||
      list.instructor?._id?.toString() === data.userId.toString();
    const visibleLessons = lessionbycou.map((lesson) => {
      if (canViewLessons || (lesson.isPreview && !lesson.isLocked))
        return lesson;
      return {
        _id: lesson._id,
        courseId: lesson.courseId,
        title: lesson.title,
        duration: lesson.duration,
        order: lesson.order,
        isPreview: lesson.isPreview,
        isLocked: lesson.isLocked,
      };
    });
    const rattingforcoure = await Rating.find({ courseId: list._id }).lean();
    const totalRating = rattingforcoure.reduce((sum, number) => {
      return sum + Number(number.rating || number.instructorRating || 5);
    }, 0);
    const avg =
      rattingforcoure.length > 0 ? totalRating / rattingforcoure.length : 5.0;

    const result = {
      ...list,
      isRecode: isRecode,
      lessons: visibleLessons,
      Rattingleng: rattingforcoure.length,
      rattingforcoure: Number(avg.toFixed(1)),
    };
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetCourseForAdmin = async (data) => {
  try {
    const result = await Courses.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "instructor",
          foreignField: "_id",
          as: "user",
        },
      },

      {
        $lookup: {
          from: "ratings",
          localField: "_id",
          foreignField: "courseId",
          as: "ratting",
        },
      },

      {
        $lookup: {
          from: "enrollments",
          localField: "_id",
          foreignField: "courseId",
          as: "enrollment",
        },
      },

      {
        $addFields: {
          avgRatting: {
            $cond: {
              if: { $gt: [{ $size: { $ifNull: ["$ratting", []] } }, 0] },
              then: { $avg: "$ratting.rating" },
              else: 0,
            },
          },

          toatalcomment: {
            $size: { $ifNull: ["$ratting", []] },
          },

          studentsCount: {
            $size: { $ifNull: ["$enrollment", []] },
          },

          lowRatingAlert: {
            $and: [
              { $gt: [{ $size: { $ifNull: ["$ratting", []] } }, 0] },
              {
                $lt: [
                  {
                    $cond: {
                      if: {
                        $gt: [{ $size: { $ifNull: ["$ratting", []] } }, 0],
                      },
                      then: { $avg: "$ratting.rating" },
                      else: 0,
                    },
                  },
                  3.0,
                ],
              },
            ],
          },
        },
      },
      {
        $project: {
          title: 1,
          type: 1,
          status: 1,
          thumbnail: 1,
          price: 1,
          createdAt: 1,
          avgRatting: 1,
          toatalcomment: 1,
          studentsCount: 1,
          lowRatingAlert: 1,

          instructorName: { $arrayElemAt: ["$user.name", 0] },
          instructorAvatar: { $arrayElemAt: ["$user.avatar", 0] },
        },
      },
      {
        $sort: {
          lowRatingAlert: -1,
          createdAt: -1,
        },
      },
    ]);
    const review = await Promise.all(
      result.map(async (e) => {
        const coment = await Rating.find({
          courseId: e._id,
        }).populate("userId", "name avatar");

        return { ...e, reviews: coment };
      }),
    );
    return review;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const UpdateisLookedCourse = async (data) => {
  try {
    const isLooked = await Courses.findByIdAndUpdate(
      data.courseId,
      {
        status: data.status,
      },
      { new: true },
    );
    if (!isLooked) {
      throw { message: "khóa học không tồn tại!" };
    }
    const isLookedLession = await Lessons.updateMany(
      { courseId: isLooked._id },
      {
        $set: {
          isLocked: data.status === "active" ? false : true,
        },
      },
    );
    await classs.updateMany(
      { courseId: isLooked._id },
      {
        $set: {
          isLocked: data.status === "active" ? false : true,
        },
      },
    );
    return {
      isLooked: isLooked,
      isLookedLession: isLookedLession,
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};
module.exports = {
  GetAllCourses,
  CreatenewCourses,
  GetLessonById,
  GetDetailsCourse,
  GetCourseForAdmin,
  UpdateisLookedCourse,
  GetCourses,
  EditCourse,
};
