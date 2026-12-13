import { useCallback, useEffect, useState } from "react";
import { GetStudentsByIntructor, RefectStudent, RemoveStudentinClass } from "../api/class-api";

const useClassStudents = (classId) => {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [liststudents, Setliststudents] = useState([]);
  const [sucess, setSucess] = useState("");

  const RemoveStuden = async (data) => {
    try {
      const result = await RemoveStudentinClass({
        classId: data?.classId,
        studentId: data?.userId?._id,
        status: data?.status === "active" ? "remove" : "active",
      });
      setSucess(result.message);
      return result;
    } catch (error) {
      const message = error.message || "error";
      setError(message);
      throw error;
    }
  };
    const RefectStuden = async (data) => {
    try {
      const result = await RefectStudent({
        classId: data?.classId,
        studentId: data?.userId?._id,
        status: data?.status === "active" ? "remove" : "active",
      });
      setSucess(result.message);
      return result;
    } catch (error) {
      const message = error.message || "error";
      setError(message);
      throw error;
    }
  };
  const GetAllStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const list = await GetStudentsByIntructor({
        classId: classId,
      });
      Setliststudents(list);
    } catch (error) {
      const message = error.message || "error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [classId]);
  useEffect(() => {
    const timer = window.setTimeout(() => { void GetAllStudents(); }, 0);
    return () => window.clearTimeout(timer);
  }, [GetAllStudents]);
  return { liststudents, sucess, error, loading, RemoveStuden, GetAllStudents,RefectStuden};
};
export default useClassStudents;
