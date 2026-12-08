import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import "../style/CreateExamPage.css";
import InstructorQuizTrackingView from "../components/InstructorQuizTrackingView";
import QuizExamPreviewModal from "../components/QuizExamPreviewModal";
import QuizStudentSubmissionModal from "../components/QuizStudentSubmissionModal";
import AssignmentDetailModal from "../components/AssignmentDetailModal";
import AssignmentGradingModal from "../components/AssignmentGradingModal";
import useInstructorQuizCourses from "../hooks/useInstructorQuizCourses";

const InstructorQuizTrackingPage = ({ mode = "assessments" }) => {
  const navigate = useNavigate();
  const { courseId, classId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "quiz" ? "quiz" : "assignments";
  const viewMode = mode === "assessments" && tab === "quiz" ? "quiz" : mode;
  const targetId = mode === "assessments" ? classId : courseId;

  const {
    getResultquizz,
    getTrackingAssignments,
    resultQuizz,
    updateStatusRetake,
    gradeSubmission,
    UpdateQuizzAll,
    courses,
  } = useInstructorQuizCourses(mode);
  const classroom = courses.find((item) => String(item._id) === String(classId));
  const classCourseId = classroom?.courseId?._id || classroom?.courseId;

  useEffect(() => {
    if (targetId) {
      if (mode === "assessments" && tab === "quiz") {
        if (classCourseId) getResultquizz(classCourseId, classId);
      } else if (mode === "assessments") {
        getTrackingAssignments(targetId);
      } else {
        getResultquizz(targetId);
      }
    }
  }, [targetId, mode, tab, classCourseId, classId]);

  const [quizzesData, setQuizzesData] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState(null);

  useEffect(() => {
    if (resultQuizz && resultQuizz.length > 0) {
      setQuizzesData(resultQuizz);
      if (
        !selectedQuizId ||
        !resultQuizz.find((q) => q._id === selectedQuizId)
      ) {
        setSelectedQuizId(resultQuizz[0]._id);
      }
    } else {
      setQuizzesData([]);
      setSelectedQuizId(null);
    }
  }, [resultQuizz]);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const [previewQuiz, setPreviewQuiz] = useState(null);
  const [submissionModalData, setSubmissionModalData] = useState(null);
  const [gradingModalData, setGradingModalData] = useState(null);

  const handleAllowRetake = async (submission, quiz) => {
    const studentName = submission.student?.name || "Học viên";
    if (
      window.confirm(
        `Bạn có chắc chắn muốn cấp quyền cho "${studentName}" làm lại bài kiểm tra này không?`,
      )
    ) {
      try {
        const updated = await updateStatusRetake(submission._id, quiz.courseId);
        if (!updated) return;
        setSubmissionModalData(null);
        toast.success(`Đã mở quyền thi lại thành công cho ${studentName}!`);
        getResultquizz(classCourseId || targetId, classId);
      } catch (err) {
        console.error(err);
      }
    }
  };
  const handleAllwRetake = async (quizID) => {
    if (window.confirm(`Bạn có chắc chắn muốn cho thi lại bài này!`)) {
      try {
        const result = await UpdateQuizzAll(quizID);
        if (result.success) {
          toast.success(`Đã mở quyền thi lại thành công cho tất cả học sinh!`);
          getResultquizz(classCourseId || targetId, classId);
        }
      } catch (error) {
        console.error(error);
      }
    }
  };

  const handleSaveGrade = async (submission, score, feedback) => {
    const studentName = submission.student?.name || "Học viên";
    try {
      await gradeSubmission(submission._id, { score, feedback });
      toast.success(`Đã chấm điểm ${score}/10 thành công cho ${studentName}!`);
      if (getTrackingAssignments) {
        getTrackingAssignments(targetId);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBack = () => {
    if (mode === "assessments" && tab === "quiz") {
      navigate("/instructor/quizzes/courses");
    } else if (mode === "assessments") {
      navigate("/instructor/assessments/courses");
    } else {
      navigate("/instructor/quizzes/courses");
    }
  };

  const currentCourseOrClassTitle =
    classroom?.className ||
    quizzesData[0]?.className ||
    quizzesData[0]?.lessonTitle ||
    (mode === "assessments" ? "Lớp Học Trực Tuyến" : "Khóa Học Video");

  return (
    <div>
      {mode === "assessments" && (
        <div className="flex gap-2 px-4 pt-4">
          <button
            type="button"
            onClick={() => setSearchParams({ tab: "quiz" })}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab === "quiz" ? "bg-orange-500 text-white" : "bg-white text-slate-700"}`}
          >
            Quiz của lớp
          </button>
          <button
            type="button"
            onClick={() => setSearchParams({ tab: "assignments" })}
            className={`rounded-xl px-4 py-2 text-sm font-semibold ${tab === "assignments" ? "bg-orange-500 text-white" : "bg-white text-slate-700"}`}
          >
            Bài tập nộp
          </button>
        </div>
      )}
      <InstructorQuizTrackingView
        mode={viewMode}
        handleAllwRetake={handleAllwRetake}
        courseTitle={currentCourseOrClassTitle}
        quizzes={quizzesData}
        selectedQuizId={selectedQuizId}
        onSelectQuiz={(id) => setSelectedQuizId(id)}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        onBack={handleBack}
        onOpenExamModal={(quiz) => setPreviewQuiz(quiz)}
        onOpenSubmissionModal={(submission, quiz) =>
          setSubmissionModalData({ submission, quiz })
        }
        onOpenGradingModal={(submission, assignment) =>
          setGradingModalData({ submission, assignment })
        }
        onAllowRetake={handleAllowRetake}
      />

      {/* QUIZZ MODALS */}
      {viewMode === "quiz" && (
        <>
          <QuizExamPreviewModal
            show={!!previewQuiz}
            onHide={() => setPreviewQuiz(null)}
            quiz={previewQuiz}
          />

          <QuizStudentSubmissionModal
            show={!!submissionModalData}
            onHide={() => setSubmissionModalData(null)}
            submission={submissionModalData?.submission}
            quiz={submissionModalData?.quiz}
            onAllowRetake={(sub) =>
              handleAllowRetake(sub, submissionModalData?.quiz)
            }
          />
        </>
      )}

      {/* ASSIGNMENT MODALS */}
      {viewMode === "assessments" && (
        <>
          <AssignmentDetailModal
            show={!!previewQuiz}
            onHide={() => setPreviewQuiz(null)}
            assignment={previewQuiz}
          />

          <AssignmentGradingModal
            show={!!gradingModalData}
            onHide={() => setGradingModalData(null)}
            submission={gradingModalData?.submission}
            assignment={gradingModalData?.assignment}
            onSaveGrade={handleSaveGrade}
          />
        </>
      )}
    </div>
  );
};

export default InstructorQuizTrackingPage;
