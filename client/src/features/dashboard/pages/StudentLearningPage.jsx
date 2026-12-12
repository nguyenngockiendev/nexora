import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useMycourse } from "../../enrollments/hooks/useMyCourse";
import { Classion, Getrecentlesson } from "../api/dashboard-api";
import StudentLearningView from "../components/StudentLearningView";

const StudentLearningPage = () => {
  const { dashboard } = useOutletContext();
  const { courses, loading, error } = useMycourse();
  const [recentLesson, setRecentLesson] = useState(null);
  const [nextClass, setNextClass] = useState(null);

  useEffect(() => {
    const getLearningData = async () => {
      try {
        const lesson = await Getrecentlesson();
        setRecentLesson(lesson);
      } catch {
        setRecentLesson(null);
      }

      try {
        const classData = await Classion();
        setNextClass(classData?.nextSessionClass || null);
      } catch {
        setNextClass(null);
      }
    };

    getLearningData();
  }, []);

  return (
    <StudentLearningView
      name={dashboard?.name}
      courses={courses}
      loading={loading}
      error={error}
      recentLesson={recentLesson}
      nextClass={nextClass}
    />
  );
};

export default StudentLearningPage;
