import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useLiveCourse from "../hooks/useLiveCourses";
import { GetInstructorLiveClasses } from "../../quizz/api/quizz-api";
import SelectCourseForClass from "../components/SelectCourseForClass";

const SelectCourseForClassPage = () => {
  const { listCourseLive, loading, error } = useLiveCourse();
  const [classes, setClasses] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const getClasses = async () => {
      try {
        const result = await GetInstructorLiveClasses();
        setClasses(Array.isArray(result) ? result : []);
      } catch (error) {
        setClassesError(
          error.response?.data?.message || "Chưa lấy được số lớp đang hoạt động.",
        );
      } finally {
        setClassesLoading(false);
      }
    };
    getClasses();
  }, []);

  return (
    <SelectCourseForClass
      courses={listCourseLive}
      classes={classes}
      loading={loading}
      error={error}
      classesLoading={classesLoading}
      classesError={classesError}
      navigate={navigate}
    />
  );
};

export default SelectCourseForClassPage;
