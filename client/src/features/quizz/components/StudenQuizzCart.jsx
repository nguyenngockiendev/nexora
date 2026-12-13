import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock3,
  FileCheck2,
  FileQuestion,
  GraduationCap,
  Pencil,
  Play,
  Search,
  Target,
  UserRound,
  Users,
  Video,
} from "lucide-react";
import "./StudentQuizList.css";

const statusTabs = [
  { key: "ALL", label: "Tất cả" },
  { key: "NOT_STARTED", label: "Chưa làm" },
  { key: "PASSED", label: "Đã đạt" },
  { key: "FAILED", label: "Chưa đạt" },
];

const StudentQuizzCart = ({
  navigate,
  mode,
  setMode,
  searchTerm,
  setSearchTerm,
  activeTab,
  setActiveTab,
  filteredQuizzes = [],
}) => {
  const isClassMode = mode === "class";

  return (
    <div className={`student-quiz-page ${isClassMode ? "is-class-mode" : ""}`}>
      <div className="student-quiz-heading">
        <div>
          <h1>Bài kiểm tra</h1>
          <p>Luyện tập và kiểm tra kiến thức theo hành trình học của bạn</p>
        </div>
        <div className="student-quiz-mode" role="group" aria-label="Loại bài kiểm tra">
          <button
            type="button"
            className={!isClassMode ? "active" : ""}
            aria-pressed={!isClassMode}
            onClick={() => setMode("recorded")}
          >
            <GraduationCap size={20} /> Tự học
          </button>
          <button
            type="button"
            className={isClassMode ? "active" : ""}
            aria-pressed={isClassMode}
            onClick={() => setMode("class")}
          >
            <Users size={20} /> Trong lớp
          </button>
        </div>
      </div>

      <section className="student-quiz-hero">
        <div className="student-quiz-hero-copy">
          <span className="student-quiz-hero-icon">{isClassMode ? <Users size={34} /> : <Check size={36} />}</span>
          <span className="student-quiz-hero-divider" />
          <div>
            <h2>{isClassMode ? "Kiểm tra trong lớp học" : "Ôn tập theo nhịp của bạn"}</h2>
            <p>{isClassMode ? "Bài kiểm tra thuộc các lớp bạn đang tham gia" : "Bài kiểm tra từ các khóa video đã mua"}</p>
          </div>
        </div>
        <div className="student-quiz-hero-art" aria-hidden="true">
          <div className="student-quiz-art-sheet back" />
          <div className="student-quiz-art-sheet front">
            <FileCheck2 size={81} strokeWidth={1.5} />
          </div>
          <Pencil className="student-quiz-art-pencil" size={51} strokeWidth={1.8} />
        </div>
      </section>

      <div className="student-quiz-toolbar">
        <label className="student-quiz-search">
          <Search size={21} />
          <input
            type="search"
            placeholder={isClassMode ? "Tìm bài kiểm tra, khóa học..." : "Tìm kiếm bài kiểm tra, khóa học..."}
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>
        <div className="student-quiz-filters" role="group" aria-label="Lọc theo kết quả">
          {statusTabs.map((tab) => (
            <button
              type="button"
              key={tab.key}
              className={activeTab === tab.key ? "active" : ""}
              aria-pressed={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredQuizzes.length > 0 ? (
        <div className="student-quiz-results">
          {filteredQuizzes.map((quiz) => {
            const isPassed = quiz.status === "PASSED";
            const isFailed = quiz.status === "FAILED";
            const isNotStarted = quiz.status === "NOT_STARTED";
            const canRetake = Boolean(quiz.lastAttempt && (!quiz.classId || quiz.lastAttempt.status === "retake"));
            const canStart = isNotStarted || canRetake;
            const score = Number(quiz.lastAttempt?.score);
            const scoreLabel = Number.isFinite(score) ? ` (${score.toFixed(1)}đ)` : "";

            return (
              <article className="student-quiz-row" key={quiz.quizId || quiz.lessonId}>
                <span className="student-quiz-thumbnail" aria-hidden="true">
                  {isClassMode ? <Users size={38} /> : <Play size={37} fill="currentColor" />}
                </span>
                <div className="student-quiz-row-title">
                  <span className="student-quiz-course-tag">
                    {isClassMode ? <Users size={13} /> : <Video size={13} />}
                    {isClassMode ? "Lớp học" : "Khóa video"}: {quiz.courseTitle || "Khóa học"}
                  </span>
                  <h3>{quiz.lessonTitle || quiz.quizTitle || "Bài kiểm tra"}</h3>
                  <p><UserRound size={14} /> GV: {quiz.instructorName || "Giảng viên"}</p>
                </div>
                <div className="student-quiz-row-meta">
                  <span><Clock3 size={17} /> {quiz.duration ?? 15} phút</span>
                  <span><Target size={18} /> Điểm đạt: {Number(quiz.passScore ?? 8).toFixed(1)}/10</span>
                </div>
                <span className={`student-quiz-status ${isPassed ? "passed" : isFailed ? "failed" : "not-started"}`}>
                  <i />{isPassed ? `Đã đạt${scoreLabel}` : isFailed ? `Chưa đạt${scoreLabel}` : "Chưa làm"}
                </span>
                {canStart ? (
                  <button
                    type="button"
                    className="student-quiz-action"
                    onClick={() => navigate(`/quizz/lession/${quiz.lessonId}`)}
                  >
                    {isNotStarted ? "Bắt đầu làm bài" : isClassMode ? "Thi lại" : "Làm lại"}
                    <ArrowRight size={18} />
                  </button>
                ) : (
                  <span className="student-quiz-no-action">
                    {isPassed ? <Award size={17} /> : <FileQuestion size={17} />}
                    {isPassed ? "Đã hoàn thành" : "Chờ mở thi lại"}
                  </span>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="student-quiz-empty">
          <span><BookOpen size={31} /></span>
          <h3>Không tìm thấy bài kiểm tra nào</h3>
          <p>
            {searchTerm
              ? `Không có bài kiểm tra phù hợp với “${searchTerm}”.`
              : `Hiện chưa có bài kiểm tra ${isClassMode ? "trong lớp" : "tự học"} ở mục này.`}
          </p>
        </div>
      )}
    </div>
  );
};

export default StudentQuizzCart;
