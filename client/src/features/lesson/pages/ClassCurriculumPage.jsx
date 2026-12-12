import { useEffect, useState } from "react";
import { useNavigate, useParams, useOutletContext } from "react-router-dom";
import { toast } from "react-toastify";
import useShareSocket from "../../../shared/hooks/useSocket";
import useDeleteLessionbyid from "../hooks/useDeletelession";
import useUpdatelession from "../hooks/useUpdatelession";
import {
  GetLessionDetails,
  RetryLessonNormalization,
  saveClassLessonOrder,
} from "../api/lession-api";
import ClassCurriculum from "../components/ClassCurriculum";

const ClassCurriculumPage = () => {
  const { courseId, classId } = useParams();
  const navigate = useNavigate();
  const { dashboard } = useOutletContext() || {};
  const socket = useShareSocket();
  const { Delete } = useDeleteLessionbyid();
  const { update } = useUpdatelession();
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [process, setProcess] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [retryingLessonId, setRetryingLessonId] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const selectedLesson = lessons.find((item) => item._id === selectedLessonId);
  const hasProcessingLesson = lessons.some(
    (item) =>
      item.status === "PROCESSING" ||
      item.normalizationStatus === "PROCESSING",
  );

  useEffect(() => {
    let active = true;
    const loadLessons = async () => {
      try {
        const result = await GetLessionDetails(courseId, classId);
        if (active) setLessons(result);
      } catch (error) {
        if (active) {
          setError(error.response?.data?.message || "Chưa tải được bài học của lớp.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadLessons();
    return () => {
      active = false;
    };
  }, [courseId, classId]);

  useEffect(() => {
    if (!socket) return;
    const onProgress = (result) => {
      if (!result?.lessionId) return;
      setProcess(result);
      setLessons((previous) =>
        previous.map((item) =>
          item._id === result.lessionId
            ? {
                ...item,
                status: result.status ?? item.status,
                normalizationStatus: result.normalizationStatus ?? item.normalizationStatus,
              }
            : item,
        ),
      );
    };
    socket.on("messageChangettext", onProgress);
    return () => socket.off("messageChangettext", onProgress);
  }, [socket]);

  useEffect(() => {
    if (!hasProcessingLesson) return;
    const timer = setInterval(async () => {
      try {
        const result = await GetLessionDetails(courseId, classId);
        const byId = new Map(result.map((item) => [item._id, item]));
        setLessons((previous) =>
          previous.map((item) =>
            item.status === "PROCESSING" || item.normalizationStatus === "PROCESSING"
              ? byId.get(item._id) || item
              : item,
          ),
        );
      } catch (error) {
        console.error("Không thể tải trạng thái bài học:", error);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [courseId, classId, hasProcessingLesson]);

  const deleteLesson = async (id) => {
    if (!(await Delete(id))) {
      toast.error("Chưa thể xóa bài học.");
      return;
    }
    setLessons((previous) => previous.filter((item) => item._id !== id));
    if (selectedLessonId === id) setSelectedLessonId(null);
    toast.success("Xóa bài học thành công.");
  };

  const analyzeLesson = async (id) => {
    const result = await update(id, { status: "PROCESSING" });
    if (!result) {
      toast.error("Chưa thể bắt đầu phân tích video.");
      return;
    }
    setLessons((previous) =>
      previous.map((item) =>
        item._id === id
          ? { ...item, status: "PROCESSING", normalizationStatus: null }
          : item,
      ),
    );
    toast.info("Đang phân tích video.");
  };

  const retryNormalization = async (id) => {
    setRetryingLessonId(id);
    try {
      const result = await RetryLessonNormalization(id);
      setLessons((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, normalizationStatus: result.normalizationStatus } : item,
        ),
      );
      if (result.normalizationStatus === "READY") {
        toast.success("Đã chuẩn hóa nội dung. Có thể tạo quiz.");
      }
    } catch (error) {
      if ([502, 503].includes(error.response?.status)) {
        setLessons((previous) =>
          previous.map((item) =>
            item._id === id ? { ...item, normalizationStatus: "FAILED" } : item,
          ),
        );
      }
      toast.error(error.response?.data?.message || "Chưa thể chuẩn hóa nội dung.");
    } finally {
      setRetryingLessonId(null);
    }
  };

  const moveLesson = async (id, direction) => {
    const from = lessons.findIndex((item) => item._id === id);
    const to = from + direction;
    if (savingOrder || from < 0 || to < 0 || to >= lessons.length) return;
    const ordered = [...lessons];
    [ordered[from], ordered[to]] = [ordered[to], ordered[from]];
    setSavingOrder(true);
    try {
      await saveClassLessonOrder(courseId, classId, ordered.map((item) => item._id));
      const positions = new Map(ordered.map((item, index) => [item._id, index + 1]));
      setLessons((previous) =>
        previous
          .map((item) => ({ ...item, order: positions.get(item._id) ?? item.order }))
          .sort((a, b) => a.order - b.order),
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Chưa thể đổi thứ tự bài học.");
    } finally {
      setSavingOrder(false);
    }
  };

  return (
    <ClassCurriculum
      lessons={lessons}
      loading={loading}
      error={error}
      process={process}
      selectedLesson={selectedLesson}
      retryingLessonId={retryingLessonId}
      savingOrder={savingOrder}
      role={dashboard?.role}
      navigate={navigate}
      classId={classId}
      courseId={courseId}
      onSelectLesson={setSelectedLessonId}
      onDelete={deleteLesson}
      onAnalyze={analyzeLesson}
      onRetryNormalization={retryNormalization}
      onMoveLesson={moveLesson}
    />
  );
};

export default ClassCurriculumPage;
