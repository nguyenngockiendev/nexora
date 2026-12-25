const fs = require("fs");
const { setTimeout: wait } = require("node:timers/promises");
const { requireClassAccess } = require("../../lessons/class-lesson-access");
const Courses = require("../../courses/Courses");
const Lessons = require("../../lessons/Lessons");
const LessonTranscripts = require("../../lessons/LessonTranscripts");
const {
  QuizzGenWithAI,
  ScanPDFWithAI,
  responsOpenAI,
  GenAIquiz,
} = require("../providers/ai-provider.service");
const {
  PromtsforAI,
  PromtsPdfforAI,
  NormalizeTranscriptPrompt,
} = require("./prompts");
const { PDFDocument } = require("pdf-lib");
const LessonNormalizedContent = require("../../lessons/LessonNormalizedContent");

const DEFAULTQUESTION = 25;
const NORMALIZED_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    normalizedChunks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          index: { type: "integer" },
          title: { type: "string" },
          content: { type: "string" },
          sources: {
            type: "array",
            items: {
              type: "object",
              properties: { chunkIndex: { type: "integer" } },
              required: ["chunkIndex"],
              additionalProperties: false,
            },
          },
        },
        required: ["index", "title", "content", "sources"],
        additionalProperties: false,
      },
    },
  },
  required: ["normalizedChunks"],
  additionalProperties: false,
};
const generateQuizAI = async (data) => {
  try {
    if (data.questionCount === null) {
      throw { status: 404, message: "chưa nhập số lượng câu mong muốn!" };
    }
    const ExisLession = await Lessons.findById(data.lessionId);
    if (!ExisLession) {
      throw { status: 404, message: "Bài học này ko tồn tại!" };
    }

    if (ExisLession.classId)
      await requireClassAccess(
        ExisLession.classId,
        ExisLession.courseId,
        data.userId,
        true,
      );
    else if (
      !(await Courses.exists({
        _id: ExisLession.courseId,
        instructor: data.userId,
      }))
    ) {
      throw {
        status: 403,
        message: "Bạn không có quyền tạo Quiz AI cho khóa học này!",
      };
    }
    const Exitstranc = await LessonNormalizedContent.findOne({
      lessonId: ExisLession._id,
      status: "READY",
    })
      .select("normalizedChunks")
      .lean();
    if (!Exitstranc || Exitstranc.normalizedChunks.length === 0) {
      throw {
        status: 404,
        message: "Lỗi chưa tạo trancrip. hãy tạo Trancrip trước!",
      };
    }

    const count = Number(data.questionCount);
    if (!Number.isInteger(count) || count < 1 || count > DEFAULTQUESTION) {
      throw {
        status: 404,
        message:
          "Số lượng câu hỏi không đúng định dang hoặc quá 25 câu Quizz , hãy nhập lại số lượng câu hỏi <= 25 và > 0",
      };
    }
    const arr = Exitstranc.normalizedChunks.map((item) => {
      return { index: item.index, title: item.title, content: item.content };
    });
    const dataAI = PromtsforAI(data.questionCount, arr);
    const finalResult = await GenAIquiz(dataAI);

    if (Number(finalResult.length) !== count) {
      throw {
        status: 404,
        message: "AI trả về dữ liệu không đủ câu hỏi .Hãy làm lại!",
      };
    }

    if (finalResult.options > 4 || finalResult.options < 0) {
      throw {
        status: 404,
        message:
          "Lỗi sinh bài thi: Đáp án câu hỏi do AI tạo ra bị thiếu hoặc sai chỉ số!!",
      };
    }

    return finalResult;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const ScanPDFAI = async (data) => {
  try {
    if (!data.file) {
      throw {
        status: 400,
        message: "Vui lòng chọn file PDF đề thi!",
      };
    }

    const isExampdf = await Courses.findById(data.courseId);

    if (!isExampdf) {
      throw {
        status: 404,
        message:
          "Lỗi sinh nộp bài scan PDF. Không tồn tại Course, hãy chắc chắn bạn tạo course!",
      };
    }

    const pdfBuffer = fs.readFileSync(data.file);
    const sourcePdf = await PDFDocument.load(pdfBuffer);
    const totalPages = sourcePdf.getPageCount();
    const pagesPerChunk = 12;

    const uniqueQuestions = new Map();

    for (let start = 0; start < totalPages; start += pagesPerChunk) {
      const end = Math.min(start + pagesPerChunk + 1, totalPages);
      const subPdf = await PDFDocument.create();

      const pageIndices = [];
      for (let i = start; i < end; i++) {
        pageIndices.push(i);
      }

      const copiedPages = await subPdf.copyPages(sourcePdf, pageIndices);
      copiedPages.forEach((page) => subPdf.addPage(page));

      const subPdfBytes = await subPdf.save();
      const chunkBase64 = Buffer.from(subPdfBytes).toString("base64");

      const resultpromt = PromtsPdfforAI(chunkBase64);
      const chunkResult = await ScanPDFWithAI(resultpromt);

      if (Array.isArray(chunkResult)) {
        for (const q of chunkResult) {
          if (
            !q?.question ||
            !Array.isArray(q.options) ||
            q.options.length < 2 ||
            q.correctAnswer === undefined
          ) {
            continue;
          }
          const key = q.question
            .toLowerCase()
            .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'’“”]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          if (key && !uniqueQuestions.has(key)) {
            uniqueQuestions.set(key, q);
          }
        }
      }

      if (end === totalPages) break;
    }

    const result = Array.from(uniqueQuestions.values());
    if (result.length === 0) {
      throw {
        status: 400,
        message: "Không trích xuất được câu hỏi hợp lệ nào từ file PDF!",
      };
    }

    for (const question of result) {
      if (
        !question.question ||
        !question.options ||
        question.options.length < 2 ||
        question.correctAnswer === undefined
      ) {
        throw {
          status: 400,
          message:
            "Lỗi sinh bài thi: Câu hỏi không hợp lệ, thiếu trường hoặc số lượng phương án không đúng!",
        };
      }
    }
    return result;
  } catch (error) {
    console.log(error);
    throw error;
  } finally {
    if (data.file && fs.existsSync(data.file)) {
      fs.unlinkSync(data.file);
    }
  }
};
const LessonNormalized = async (lessonId) => {
  const lesson = await Lessons.findById(lessonId);
  if (!lesson || lesson.status !== "TRANSCRIPT_READY") {
    throw new Error("Bài học chưa có transcript sẵn sàng để chuẩn hóa!");
  }

  const chunks = await LessonTranscripts.find({ lessonId }).sort({
    chunkIndex: 1,
  });

  if (
    chunks.length === 0 ||
    chunks.some((chunk) => chunk.status !== "DONE" || !chunk.text?.trim())
  ) {
    throw new Error("Transcript thiếu nội dung hoặc chưa xử lý xong!");
  }

  const existing = await LessonNormalizedContent.findOne({ lessonId });
  if (existing && existing.status !== "FAILED") return existing;
  if (existing) {
    await LessonNormalizedContent.deleteOne({
      _id: existing._id,
      status: "FAILED",
    });
  }

  let run;
  try {
    run = await LessonNormalizedContent.create({
      lessonId,
      status: "PROCESSING",
    });
  } catch (error) {
    if (error.code !== 11000) throw error;
    return LessonNormalizedContent.findOne({ lessonId });
  }

  try {
    const currentLesson = await Lessons.exists({
      _id: lessonId,
      status: "TRANSCRIPT_READY",
      updatedAt: lesson.updatedAt,
    });
    if (!currentLesson) {
      throw new Error("Bài học đã thay đổi trong lúc chuẩn bị chuẩn hóa!");
    }

    const input = chunks.map(({ chunkIndex, text }) => ({ chunkIndex, text }));
    const groups = [];
    let group = [];
    for (const chunk of input) {
      const character = JSON.stringify([...group, chunk]).length;
      if (group.length > 0 && character > 10000) {
        groups.push(group);
        group = [];
      }
      group.push(chunk);
    }
    if (group.length > 0) groups.push(group);

    const retryDelays = [2000, 4000, 8000];
    const normalizedChunks = [];
    for (let i = 0; i < groups.length; i++) {
      const currentGroup = groups[i];
      const chunksForAI = [...currentGroup];

      if (i > 0) {
        const previousGroup = groups[i - 1];
        chunksForAI.unshift(previousGroup[previousGroup.length - 1]);
      }

      if (i < groups.length - 1) {
        chunksForAI.push(groups[i + 1][0]);
      }

      const coreStart = currentGroup[0].chunkIndex;
      const coreEnd = currentGroup[currentGroup.length - 1].chunkIndex;

      const sourceIndexes = new Set(
        chunksForAI.map(({ chunkIndex }) => chunkIndex),
      );
      const prompt = NormalizeTranscriptPrompt(chunksForAI, coreStart, coreEnd);
      let result;
      for (let attempt = 0; ; attempt++) {
        try {
          result = await QuizzGenWithAI(prompt, NORMALIZED_RESPONSE_SCHEMA);
          break;
        } catch (error) {
          const retryable = error.status === 503 || error.code === "INVALID_AI_JSON";
          if (!retryable || attempt === retryDelays.length)
            throw error;
          await wait(retryDelays[attempt] + Math.floor(Math.random() * 500));
          const active = await LessonNormalizedContent.exists({
            _id: run._id,
            status: "PROCESSING",
          });
          if (!active) return null;
        }
      }
      if (!Array.isArray(result?.normalizedChunks)) {
        throw new Error("AI không trả về nội dung chuẩn hóa hợp lệ!");
      }

      for (const item of result.normalizedChunks) {
        if (
          typeof item?.title !== "string" ||
          !item.title.trim() ||
          typeof item.content !== "string" ||
          !item.content.trim() ||
          !Array.isArray(item.sources) ||
          item.sources.length === 0
        ) {
          throw new Error(
            `Nhóm ${i + 1}/${groups.length}, mục ${normalizedChunks.length + 1} thiếu title, content hoặc sources!`,
          );
        }
        const itemSources = item.sources.map((source) =>
          Number.isInteger(source) ? source : source?.chunkIndex,
        );
        const lastSource = Math.max(...itemSources);
        if (
          itemSources.some(
            (chunkIndex) =>
              !Number.isInteger(chunkIndex) || !sourceIndexes.has(chunkIndex),
          )
        ) {
          throw new Error(
            `Nhóm ${i + 1}/${groups.length}: sources ${JSON.stringify(item.sources)} không có trong transcript đầu vào!`,
          );
        }
        // Chunk ngoài vùng chính chỉ là ngữ cảnh. Nhóm có chunk cuối nằm ở lượt
        // sau sẽ được xử lý ở lượt sau, thay vì làm hỏng toàn bộ bài học.
        if (lastSource < coreStart || lastSource > coreEnd) {
          console.warn(
            `Bỏ đơn vị ngoài vùng chuẩn hóa ${coreStart}-${coreEnd}; nguồn cuối: ${lastSource}`,
          );
          continue;
        }

        normalizedChunks.push({
          index: normalizedChunks.length,
          title: item.title.trim(),
          content: item.content.trim(),
          sources: [...new Set(itemSources)]
            .sort((a, b) => a - b)
            .map((chunkIndex) => ({ chunkIndex })),
        });
      }
    }
    if (normalizedChunks.length === 0) {
      throw new Error("AI không trả về nội dung chuẩn hóa!");
    }

    return await LessonNormalizedContent.findOneAndUpdate(
      { _id: run._id, status: "PROCESSING" },
      { $set: { status: "READY", normalizedChunks } },
      { new: true, runValidators: true },
    );
  } catch (error) {
    await LessonNormalizedContent.updateOne(
      { _id: run._id, status: "PROCESSING" },
      { $set: { status: "FAILED" } },
    );
    throw error;
  }
};

module.exports = {
  generateQuizAI,
  ScanPDFAI,
  LessonNormalized,
};
