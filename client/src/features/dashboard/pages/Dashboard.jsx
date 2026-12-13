import InstructorDashboard from "./InstructorDashboard";
import AdminDashboard from "./AdminDashboard";
import { Navigate, useOutletContext } from "react-router-dom";

const Dashboard = () => {
  const { dashboard, error, loading } = useOutletContext();

  if (loading) {
    return (
      <div className="p-10 text-center text-slate-500 font-medium">
        Đang tải bảng điều khiển...
      </div>
    );
  }
  if (error) {
    return (
      <div className="p-10 text-center text-slate-500 font-medium">
        Đang tải bảng điều khiển...
      </div>
    );
  }

  if (dashboard?.role === "admin") {
    return <AdminDashboard />;
  }

  if (dashboard?.role === "instructor") {
    return <InstructorDashboard />;
  }
  if (dashboard?.role === "student") {
    return <Navigate to="/student/learning" replace />;
  }
};

export default Dashboard;
