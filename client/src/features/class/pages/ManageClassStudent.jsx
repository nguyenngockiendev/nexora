import { toast } from "react-toastify";
import ClassStudents from "../components/ClassStudents";
import { useNavigate, useParams } from "react-router-dom";
import useClassStudents from "../hooks/useClassStudents";
import useJoinClass from "../hooks/useJoinLiveClass";

const ManageClassStudents = () => {
  const { classId } = useParams();

  const { liststudents, error, loading, RemoveStuden, RefectStuden, GetAllStudents } =
    useClassStudents(classId);
  const { classs } = useJoinClass(classId);
    
  const handremoveStudent = async (data) => {
    try {
      const result = await RemoveStuden(data);
      await GetAllStudents();
      toast.success(result?.message || "Đã cập nhật học viên.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Chưa thể cập nhật học viên.");
    }
  };
  const handleRestoreStudent = async (data) => {
    try {
      const result = await RefectStuden(data);
      await GetAllStudents();
      toast.success(result?.message || "Đã khôi phục học viên.");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Chưa thể khôi phục học viên.");
    }
  };
  const navigate = useNavigate();

  return (
    <ClassStudents
      liststudents={liststudents}
      error={error}
      loading={loading}
      handremoveStudent={handremoveStudent}
      handRestoreStudent={handleRestoreStudent}
      className={classs?.className}
      navigate={navigate}
    />
  );
};

export default ManageClassStudents;
