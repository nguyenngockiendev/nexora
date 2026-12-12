import { useEffect, useState } from "react";
import { GetStudentWeekSchedule } from "../api/dashboard-api";
import StudentProgressView from "../components/StudentProgressView";

const StudentProgressPage = () => {
  const [weekDays, setWeekDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const getWeekSchedule = async () => {
      try {
        const result = await GetStudentWeekSchedule();
        setWeekDays(Array.isArray(result) ? result : []);
      } catch (err) {
        setError(err.response?.data?.message || "Chưa tải được lịch học tuần này.");
      } finally {
        setLoading(false);
      }
    };

    getWeekSchedule();
  }, []);

  return <StudentProgressView weekDays={weekDays} loading={loading} error={error} />;
};

export default StudentProgressPage;
