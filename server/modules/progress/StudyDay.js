const mongoose = require("mongoose");

const studyDaySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studyDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    videoLessonIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lesson" }],
      default: [],
    },
    quizIds: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Quiz" }],
      default: [],
    },
  },
  { timestamps: true },
);

studyDaySchema.index({ userId: 1, studyDate: 1 }, { unique: true });

module.exports = mongoose.model("StudyDay", studyDaySchema);
