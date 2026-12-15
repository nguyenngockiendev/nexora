import CreateExamPage from "../pages/CreateExamPage";
import TakeQuizPage from "../pages/TakeQuizPage";
import StudentQuizListPage from "../pages/StudentQuizListPage";
import AssessmentHubPage from "../pages/AssessmentHubPage";
import InstructorQuizCourseListPage from "../pages/InstructorQuizCourseListPage";
import InstructorQuizTrackingPage from "../pages/InstructorQuizTrackingPage";
import StudentFocusExamPage from "../pages/StudentFocusExamPage";
import StudentExamBankPage from "../pages/StudentExamBankPage";
import { Navigate } from "react-router-dom";

const quizzRoutes = [
  // Danh sách môn học đã mua để ôn thi
  {
    path: "student/exam-bank",
    element: <StudentExamBankPage />,
  },
  // Màn hình làm đề 60 câu trọng tâm theo từng môn (courseId)
  {
    path: "student/focus-exam/:courseId",
    element: <StudentFocusExamPage />,
  },
  {
    path: "student/focus-exam",
    element: <StudentFocusExamPage />,
  },
  {
    path: "quizz/lession/:lessionId",
    element: <TakeQuizPage />,
  },
  {
    path: "create_quizz/lession/:courseId",
    element: <CreateExamPage />,
  },
  {
    path: "create_quizz/lession",
    element: <Navigate to="/instructor/lessons" replace />,
  },
  {
    path: "create_quizz/class/:courseId",
    element: <CreateExamPage mode="class" />,
  },
  {
    path: "create_quizz/class",
    element: <Navigate to="/my/class" replace />,
  },
  {
    path: "student/quizzes",
    element: <StudentQuizListPage />,
  },
  {
    path: "instructor/assessments",
    element: <AssessmentHubPage />,
  },
  {
    path: "instructor/quizzes",
    element: <InstructorQuizCourseListPage mode="classQuiz" tab="quiz" />,
  },
  {
    path: "instructor/quizzes/courses",
    element: <InstructorQuizCourseListPage mode="classQuiz" tab="quiz" />,
  },
  {
    path: "instructor/assessments/courses",
    element: <InstructorQuizCourseListPage mode="assessments" />,
  },
  {
    path: "instructor/quizzes/:courseId",
    element: <Navigate to="/instructor/quizzes/courses" replace />,
  },
  {
    path: "instructor/assessments/:classId",
    element: <InstructorQuizTrackingPage mode="assessments" />,
  },
];

export default quizzRoutes;
