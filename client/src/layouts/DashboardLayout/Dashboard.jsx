import { memo, useCallback, useMemo, useRef, useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import { Menu } from "lucide-react";

import useDashboats from "../../features/dashboard/hooks/useDashboats";
import CornerOrangeButton from "./components/ButtonInfor";
import AssistantChat from "../../features/ai-assistant/components/AssistantChat";

const MemoAssistantChat = memo(AssistantChat);

const Dashboard = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const assistantContextRef = useRef(null);
  const getLessonContext = useCallback(
    () => assistantContextRef.current?.() || null,
    [],
  );
  const { dashboard, setDashboard, loading, error } = useDashboats();
  const outletContext = useMemo(
    () => ({ dashboard, setDashboard, loading, assistantContextRef, error }),
    [dashboard, setDashboard, loading, error],
  );
  return (
    <div
      className="relative min-h-screen flex overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #fff8f3 0%, #fef3e8 40%, #fdf0e8 70%, #f9f5ff 100%)",
      }}
    >
      <div className="fixed w-[700px] h-[700px] -top-[200px] -left-[150px] rounded-full bg-orb-1 pointer-events-none z-0 opacity-60" />
      <div className="fixed w-[600px] h-[600px] -bottom-[150px] -right-[150px] rounded-full bg-orb-2 pointer-events-none z-0 opacity-50" />
      <div className="fixed w-[500px] h-[500px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orb-3 pointer-events-none z-0 opacity-40" />
      <div className="fixed inset-0 bg-mesh pointer-events-none z-0" />
      <div className="app-page-blue-glow fixed inset-0 pointer-events-none z-0" />

      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        dashboard={dashboard}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 z-10 ${collapsed ? "md:ml-[74px]" : "md:ml-[225px]"} ml-0`}
      >
        <main className="relative flex-1 p-2.5 md:p-3.5 overflow-x-hidden">
          {/* Top bar controls on mobile */}
          <div className="flex items-center justify-between md:hidden mb-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex items-center justify-center w-10 h-10 rounded-2xl bg-white/80 backdrop-blur-md border border-white/90 shadow-sm text-slate-700 hover:text-orange-600 active:scale-95 transition-all cursor-pointer"
              aria-label="Mở menu"
            >
              <Menu size={20} />
            </button>
          </div>

          <CornerOrangeButton dashboard={dashboard} />
          <Outlet context={outletContext} />
        </main>
      </div>
      <MemoAssistantChat getLessonContext={getLessonContext} />
    </div>
  );
};

export default Dashboard;
