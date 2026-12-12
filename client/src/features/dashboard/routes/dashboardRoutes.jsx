import Dashboard from "../pages/Dashboard";
import StudentLearningPage from "../pages/StudentLearningPage";
import StudentProgressPage from "../pages/StudentProgressPage";

const dashboardRoutes = [
  {
    path: "dashboard",
    element: <Dashboard />,
  },
  {
    path: "student/learning",
    element: <StudentLearningPage />,
  },
  {
    path: "student/progress",
    element: <StudentProgressPage />,
  },
];

export default dashboardRoutes;
