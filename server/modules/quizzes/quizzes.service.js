const { requireClassAccess } = require("../lessons/class-lesson-access");
const Courses = require("../courses/Courses");
const Lessons = require("../lessons/Lessons");
const errollment = require("../enrollments/Enrollments");
const quizz = require("./Quizz");
const attempQuizz = require("./QuizAttempts");
const Quizz = require("./Quizz");
const QuizAttempts = require("./QuizAttempts");
const AssignmentSubmissions = require("../classes/AssignmentSubmissions");
const Assignments = require("../classes/Assignments");
const Class = require("../classes/Class");
const StudyDay = require("../progress/StudyDay");

const CreateQuizByIntructor = async (data) => {
  try {
    const checkLession = await Lessons.findById(data?.lessonId);
    if (!checkLession) {
      throw { status: 404, message: "Bài học không tồn tại!" };
    }

    if (checkLession.classId)
      await requireClassAccess(
        checkLession.classId,
        checkLession.courseId,
        data.userId,
        true,
      );
    const isOwner = await Courses.findOne({
      _id: checkLession.courseId,
      instructor: data.userId,
    });
    if (!isOwner) {
      throw {
        status: 403,
        message:
          "Bạn không có quyền tạo bài kiểm tra cho khóa học của giảng viên khác!",
      };
    }

    const resultForm = {
      ...data,
      status: "draft",
      courseId: checkLession.courseId,
    };
    const result = await quizz(resultForm).save();

    if (!result) {
      throw { status: 400, message: "Tạo bài kiểm tra thất bại!" };
    }
    return { result: result, message: "Tạo bài kiểm tra thành công!" };
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.lessonId) {
      throw {
        status: 409,
        message:
          "Bài học đã có quiz. Hãy chọn lại bài học để cập nhật quiz hiện có.",
      };
    }
    throw error;
  }
};

const GetQuizzById = async (data) => {
  try {
    const lesson = await Lessons.findById(data.lessonId);
    if (
      !lesson ||
      (lesson.classId && lesson.isLocked && data.role === "student")
    )
      throw { status: 404, message: "Bài học không khả dụng." };
    if (lesson.classId)
      await requireClassAccess(
        lesson.classId,
        lesson.courseId,
        data.userId,
        data.role !== "student",
      );
    if (lesson.classId && data.role === "student") {
      const attempt = await QuizAttempts.findOne({
        lessonId: data.lessonId,
        studentId: data.userId,
      });
      if (attempt?.status === "submitted") {
        throw {
          status: 403,
          message: "Giảng viên chưa mở lượt làm lại bài kiểm tra này!",
        };
      }
    }
    const res = await quizz
      .findOne({ lessonId: data.lessonId })
      .populate("courseId", "title")
      .lean();
    if (!res) {
      throw { status: 404, message: "Bài học này chưa có bài kiểm tra!" };
    }

    if (data.role === "instructor" || data.role === "admin") {
      return res;
    }

    return {
      ...res,
      questions: res.questions.map(
        ({ correctAnswer, explanation, ...rest }) => rest,
      ),
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const UpdateQuizzbyIntructor = async (data) => {
  try {
    const checkLession = await Lessons.findById(data?.lessonId);
    if (!checkLession) {
      throw { status: 404, message: "Bài học không tồn tại!" };
    }

    const isOwner = await Courses.findOne({
      _id: checkLession.courseId,
      instructor: data.userId,
    });
    if (!isOwner) {
      throw {
        status: 403,
        message:
          "Bạn không có quyền chỉnh sửa bài kiểm tra của giảng viên khác!",
      };
    }

    if (checkLession.classId)
      await requireClassAccess(
        checkLession.classId,
        checkLession.courseId,
        data.userId,
        true,
      );
    const update = await quizz.findOneAndUpdate(
      { lessonId: data?.lessonId },
      {
        ...data,
        courseId: checkLession?.courseId,
        status: "draft",
      },
      { new: true },
    );
    return { message: "Cập nhật bài kiểm tra thành công!", result: update };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const CreateAttempQuiz = async (data) => {
  try {
    const quiz = await quizz.findOne({ lessonId: data.lessonId });
    if (!quiz) throw { status: 404, message: "Không tìm thấy quiz." };
    const lesson = await Lessons.findById(data.lessonId);
    if (!lesson || (lesson.classId && lesson.isLocked))
      throw { status: 404, message: "Không tìm thấy bài học." };
    if (lesson.classId)
      await requireClassAccess(lesson.classId, lesson.courseId, data.id);
    const ids = Object.keys(data.answers);

    const questions = quiz.questions.filter((question) =>
      ids.includes(question._id.toString()),
    );
    const studyDate = new Date(Date.now() + 7 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    if (
      !lesson.classId &&
      !(await errollment.exists({
        userId: data.id,
        courseId: quiz.courseId,
        status: "active",
      }))
    ) {
      throw { status: 404, message: "Bạn chưa đăng ký khóa học này!" };
    }
    let correctCount = 0;
    let corecanwser = 0;
    const poin = 10 / quiz.questions.length;
    const answers = questions.map((question) => {
      const selectedAnswer = data.answers[question._id.toString()];
      const isCorrect = selectedAnswer === question.correctAnswer;

      if (isCorrect) {
        corecanwser++;
        correctCount += poin;
      }

      return {
        questionId: question._id,
        selectedAnswer,
        correctAnswer: question.correctAnswer ?? 0,
        isCorrect,
      };
    });
    const IsExitAttemps = await QuizAttempts.findOne({
      lessonId: data.lessonId,
      studentId: data.id,
    });
    if (IsExitAttemps) {
      if (lesson.classId && IsExitAttemps.status !== "retake") {
        throw {
          status: 403,
          message: "Giảng viên chưa mở lượt làm lại bài kiểm tra này!",
        };
      }
      const result = {
        answers,
        score: correctCount,
        totalQuestions: quiz.questions.length,
        correctAnswers: corecanwser,
        timeTaken: data.timeTaken,
        submittedAt: new Date(),
        status: "submitted",
      };
      const filter = { _id: IsExitAttemps._id };
      if (lesson.classId) filter.status = "retake";
      const update = await QuizAttempts.findOneAndUpdate(filter, result, {
        new: true,
      });
      if (!update) {
        throw { status: 409, message: "Lượt làm lại không còn khả dụng!" };
      }

      await StudyDay.updateOne(
        {
          userId: data.id,
          studyDate: studyDate,
        },
        {
          $addToSet: { quizIds: quiz._id },
        },
        {
          upsert: true,
        },
      );
      return update;
    }
    const result = {
      lessonId: data.lessonId,
      studentId: data.id,
      quizId: quiz._id,
      courseId: quiz.courseId,
      classId: lesson.classId || null,
      answers,
      score: correctCount,
      totalQuestions: quiz.questions.length,
      correctAnswers: corecanwser,
      timeTaken: data.timeTaken,
      status: "submitted",
    };

    const attempsId = await new attempQuizz(result).save();
    await StudyDay.updateOne(
      {
        userId: data.id,
        studyDate: studyDate,
      },
      {
        $addToSet: { quizIds: quiz._id },
      },
      {
        upsert: true,
      },
    );
    return attempsId;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetAttempsQuiz = async ({ studentId, attempsId, lessonId }) => {
  try {
    const attepms = await attempQuizz
      .findOne({ studentId, lessonId, _id: attempsId })
      .populate("quizId", "passScore")
      .select("-__v")
      .lean();

    if (!attepms) {
      throw { status: 404, message: "you not have Attemps.will do quizz!" };
    }
    let pass = false;
    if (attepms.score >= attepms.quizId.passScore) {
      pass = true;
    }
    return { attepms: attepms, pass: pass };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetCourse = async (data) => {
  try {
    const listCourse = await Courses.find({
      instructor: data.userId,
      type: { $in: ["recorded", "live"] },
    });
    if (!listCourse) {
      throw {
        status: 404,
        message:
          "khóa học không tồn tại! Bạn hãy tạo bài học trước rồi mới tạo Quiz nhé ",
      };
    }
    const courseIds = listCourse.map((c) => c._id);
    const listLession = await Lessons.find({
      courseId: { $in: courseIds },
    })
      .select("title status duration type classId")
      .populate("classId", "className")
      .populate("courseId", "title type")
      .lean();
    if (listLession.length === 0) {
      throw { status: 404, message: "bài học không tồn tại" };
    }
    return listLession;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetQuizzbyStudent = async (data) => {
  try {
    const listQuiz = await errollment
      .find({
        userId: data.userId,
        status: { $in: ["active", "completed"] },
      })
      .populate({
        path: "courseId",
        select: "title",
        populate: {
          path: "instructor",
          select: "name",
        },
      })
      .lean();
    const arr = await Promise.all(
      listQuiz.map(async (item) => {
        const course = item.courseId;
        if (!course) return null;

        const less = await Lessons.find({
          courseId: course._id,
          classId: item.classId || null,
          isLocked: { $ne: true },
        })
          .select("title")
          .lean();

        return {
          course: course,
          classId: item.classId || null,
          lession: less,
          Quizz: await Promise.all(
            less.map(async (e) => {
              const quiz = await quizz
                .findOne({ lessonId: e._id })
                .select("title duration passScore")
                .lean();
              if (!quiz) return null;
              const Attemps = await attempQuizz
                .findOne({ quizId: quiz._id, studentId: data.userId })
                .sort({ createdAt: -1 })
                .select("score status")
                .lean();
              return { quiz: quiz, Attemps: Attemps };
            }),
          ),
        };
      }),
    );
    const finalResult = arr.filter(Boolean).flatMap((item) => {
      if (!item || !item.lession || item.lession.length === 0) return [];
      return item.lession
        .map((lesson, index) => {
          const quizDetail = item.Quizz?.[index];
          if (!quizDetail) return null;
          let status = "NOT_STARTED";
          if (quizDetail.Attemps && quizDetail.Attemps.score !== undefined) {
            status =
              quizDetail.Attemps.score >= quizDetail.quiz.passScore
                ? "PASSED"
                : "FAILED";
          }

          return {
            courseId: item.course._id,
            courseTitle: item.course.title,
            instructorName: item.course.instructor?.name || "",
            classId: item.classId || null,
            lessonId: lesson._id,
            lessonTitle: lesson.title,
            quizId: quizDetail.quiz._id,
            quizTitle: quizDetail.quiz.title,
            duration: quizDetail.quiz.duration,
            passScore: quizDetail.quiz.passScore,
            status: status,
            lastAttempt: quizDetail.Attemps || null,
          };
        })
        .filter(Boolean);
    });
    return finalResult;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const GetAssessments = async (data) => {
  try {
    const Courseid = await Courses.find({ instructor: data.userId }).distinct(
      "_id",
    );
    const classLessonIds = await Lessons.find({
      courseId: { $in: Courseid },
      classId: { $ne: null },
    }).distinct("_id");
    const myAssignmentIds = await Assignments.find({
      instructorId: data.userId,
    }).distinct("_id");
    const totalQuizz = await Quizz.countDocuments({
      lessonId: { $in: classLessonIds },
    });

    const completeQuiz = await QuizAttempts.countDocuments({
      lessonId: { $in: classLessonIds },
      status: "submitted",
    });

    const pendingAssignments = await AssignmentSubmissions.countDocuments({
      assignmentId: { $in: myAssignmentIds },
      status: "pending",
    });

    const gradedAssignments = await AssignmentSubmissions.countDocuments({
      assignmentId: { $in: myAssignmentIds },
      status: "graded",
    });

    const totalAssignments = myAssignmentIds.length;
    const totalTests = totalQuizz + totalAssignments;
    const completedGraded = completeQuiz + gradedAssignments;

    const totalSubmissions = completedGraded + pendingAssignments;
    const percen =
      totalSubmissions > 0
        ? Math.round((completedGraded / totalSubmissions) * 100)
        : 100;

    const finalResult = {
      totalTests: totalTests,
      completedGraded: completedGraded,
      gradedPercent: percen,
      pendingManual: pendingAssignments,
      totalQuizzes: totalQuizz,
      totalAssignments: totalAssignments,
    };
    return finalResult;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const TrackingQuizz = async (data) => {
  try {
    const classroom = await Class.findOne({
      _id: data.classId,
      courseId: data.courseId,
      instructorId: data.userId,
    });
    if (!classroom) {
      throw { status: 404, message: "Không tìm thấy lớp học của bạn!" };
    }
    const IsexitCour = await Courses.findOne({
      _id: data.courseId,
      instructor: data.userId,
    });
    if (!IsexitCour) {
      throw { status: 404, message: "Bạn không có quyền vào nguồn này!" };
    }

    const lessonIds = await Lessons.find({ classId: data.classId }).distinct(
      "_id",
    );
    const quizzes = await Quizz.find({ lessonId: { $in: lessonIds } })
      .populate("lessonId", "title")
      .lean();

    if (!quizzes || quizzes.length === 0) {
      return [];
    }

    const quizIds = quizzes.map((q) => q._id);
    const attempts = await QuizAttempts.find({
      quizId: { $in: quizIds },
    })
      .populate("studentId", "name email avatar")
      .lean();

    const attemptsByQuizId = {};
    attempts.forEach((item) => {
      const qId = item.quizId ? item.quizId.toString() : null;
      if (!qId) return;
      if (!attemptsByQuizId[qId]) {
        attemptsByQuizId[qId] = [];
      }

      const student = item.studentId || {};
      attemptsByQuizId[qId].push({
        _id: item._id,
        student: {
          _id: student._id,
          name: student.name || "Học viên",
          email: student.email || "",
          avatar: student.avatar || "",
        },
        score: item.score,
        timeTaken: item.timeTaken,
        createdAt: item.createdAt,
        status: item.status,
        retakeCount: item.retakeCount || 0,
        answers: (item.answers || []).map((answer) => ({
          questionId: answer.questionId,
          selectedAnswer: answer.selectedAnswer,
          isCorrect: answer.isCorrect,
        })),
      });
    });

    const finalResult = quizzes.map((quiz) => {
      const lesson = quiz.lessonId || {};
      const qIdStr = quiz._id.toString();
      const quizAttempts = attemptsByQuizId[qIdStr] || [];

      return {
        _id: quiz._id,
        lessonId: lesson._id,
        quizId: quiz._id,
        courseId: quiz.courseId,
        lessonTitle: lesson.title || "Bài học",
        title: quiz.title || lesson.title || "Bài Kiểm Tra",
        duration: quiz.duration || 15,
        passScore: quiz.passScore ?? 7.0,
        questions: (quiz.questions || []).map((question) => ({
          _id: question._id,
          questionText: question.question,
          options: question.options,
          correctAnswer: question.correctAnswer,
          explanation: question.explanation,
        })),
        attempts: quizAttempts,
      };
    });

    return finalResult;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const UpdateAttempQuizz = async (data) => {
  try {
    const attempt = await QuizAttempts.findById(data.quizattempsId);
    if (!attempt || attempt.courseId.toString() !== data.courseId?.toString()) {
      throw { status: 404, message: "Lượt làm không thuộc khóa học này!" };
    }
    if (!attempt.classId) {
      throw {
        status: 400,
        message: "Quiz khóa video tự học không cần giảng viên mở lượt làm lại!",
      };
    }
    const IsexitCour = await Courses.findOne({
      _id: attempt.courseId,
      instructor: data.userId,
    });
    if (!IsexitCour) {
      throw { status: 404, message: "Bạn không có quyền vào nguồn này!" };
    }
    const isRetake = await QuizAttempts.findOne({
      _id: data.quizattempsId,
      status: "retake",
    });
    if (isRetake) {
      throw { status: 400, message: "Bài kiểm tra này đang cho làm lại!" };
    }
    const update = await QuizAttempts.findByIdAndUpdate(
      data.quizattempsId,
      {
        status: "retake",
        $inc: { retakeCount: 1 },
      },
      { new: true },
    );
    return update;
  } catch (error) {
    console.log(error);
    throw error;
  }
};
const UpdateAttempQuizzAll = async (data) => {
  try {
    const isExitAttemps = await QuizAttempts.findOne({ quizId: data.quizId });
    if (!isExitAttemps) {
      throw { status: 404, message: "Không tìm thấy bài kiểm tra!" };
    }
    if (!isExitAttemps.classId) {
      throw {
        status: 400,
        message: "Quiz khóa video tự học không cần giảng viên mở lượt làm lại!",
      };
    }
    const IsexitCour = await Courses.findOne({
      _id: isExitAttemps.courseId,
      instructor: data.userId,
    });
    if (!IsexitCour) {
      throw { status: 404, message: "Bạn không có quyền vào nguồn này!" };
    }

    if (isExitAttemps.status === "retake") {
      throw {
        status: 400,
        message: "Đang có học sinh trong trạng thái thi lại chưa nộp bài!",
      };
    }
    const update = await QuizAttempts.updateMany(
      { quizId: data.quizId },
      {
        status: "retake",
        $inc: { retakeCount: 1 },
      },
      { new: true },
    );
    return update;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

module.exports = {
  UpdateAttempQuizz,
  UpdateAttempQuizzAll,
  TrackingQuizz,
  GetAssessments,
  CreateQuizByIntructor,
  GetQuizzById,
  UpdateQuizzbyIntructor,
  CreateAttempQuiz,
  GetAttempsQuiz,
  GetCourse,
  GetQuizzbyStudent,
};
