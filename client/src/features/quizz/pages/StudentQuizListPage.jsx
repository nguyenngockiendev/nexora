import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StudentQuizzCart from "../components/StudenQuizzCart";
import useExamQuizz from "../hooks/useGetExamQuiz";
import PaginationForm from "../../../shared/components/PaginationForm";
import usePagination from "../../../shared/hooks/usePagination";

function StudentQuizListPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [mode, setMode] = useState("recorded");

  const { quizList } = useExamQuizz();

  const filteredQuizzes = quizList.filter((quiz) => {
    if (mode === "class" ? !quiz.classId : Boolean(quiz.classId)) return false;
    const matchesSearch =
      (quiz.lessonTitle || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (quiz.quizTitle || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (quiz.courseTitle || "").toLowerCase().includes(searchTerm.toLowerCase());

    if (activeTab === "ALL") return matchesSearch;
    return matchesSearch && quiz.status === activeTab;
  });
  const pagination = usePagination(filteredQuizzes, 6);
  return (
    <div className="student-quiz-list-page">
      <StudentQuizzCart
        navigate={navigate}
        mode={mode}
        setMode={(nextMode) => {
          setMode(nextMode);
          setActiveTab("ALL");
          setSearchTerm("");
          pagination.goToPage(1);
        }}
        searchTerm={searchTerm}
        setSearchTerm={(value) => {
          setSearchTerm(value);
          pagination.goToPage(1);
        }}
        activeTab={activeTab}
        setActiveTab={(value) => {
          setActiveTab(value);
          pagination.goToPage(1);
        }}
        filteredQuizzes={pagination.currentData}
      />
      {filteredQuizzes?.length > 0 && (
        <div className="student-quiz-pagination">
          <PaginationForm pagination={pagination} itemName="Bài kiểm tra" />
        </div>
      )}
    </div>
  );
}

export default StudentQuizListPage;
