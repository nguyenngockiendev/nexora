import { useEffect, useState } from "react";
import { CreateQuiz } from "../../lesson/api/lession-api";
import { GetCourseForQuizz } from "../api/quizz-api";

const useCreateQuizz = (mode = "recorded", courseId) => {
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState("");
  const [courses, setCourses] = useState([]);

  const Lession = async (lessionId, data) => {
    try {
      setError(null);
      const res = await CreateQuiz(lessionId, data);

      setNotification(res?.message);
      return res;
    } catch (error) {
      const message = error.response?.data?.message || "Đã xảy ra lỗi!";
      setError(message);
    }
  };
  useEffect(() => {
    const getCourse = async () => {
      try {
        const result = await GetCourseForQuizz(courseId);
        const lessons = Array.isArray(result) ? result : [];
        setCourses(
          lessons.filter((lesson) =>
            mode === "class"
              ? Boolean(lesson.classId)
              : !lesson.classId && lesson.courseId?.type === "recorded",
          ),
        );
      } catch (error) {
        const message = error.response?.data?.message || "Đã xảy ra lỗi!";
        setError(message);
      }
    };
    if (courseId) getCourse();
  }, [mode, courseId]);

  return { error, Lession, notification, courses };
};
export default useCreateQuizz;
