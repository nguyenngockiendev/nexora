import { NavLink, useLocation, useNavigate } from "react-router-dom";
import Nav_Sidebar from "../Nav_sidebar";
import { ChevronDown, ChevronLeft, ChevronRight, LogOut, Lightbulb } from "lucide-react";
import { useCart } from "../../../features/cart/hooks/useCart";
import { useState, useEffect } from "react";

const Sidebar = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  dashboard,
}) => {
  const { cartItems } = useCart();
  const location = useLocation();
  const [menuSelection, setMenuSelection] = useState({
    path: location.pathname,
    open: location.pathname.startsWith("/my/class"),
  });
  const menuOpen =
    menuSelection.path === location.pathname
      ? menuSelection.open
      : location.pathname.startsWith("/my/class");
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem("theme") !== "light";
  });

  const handleNavClick = () => {
    if (window.innerWidth <= 768) setMobileOpen(false);
  };
  const navigation = useNavigate();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark-coc-coc");
    } else {
      document.documentElement.classList.remove("dark-coc-coc");
    }
  }, [isDark]);

  const toggleDarkMode = () => {
    const newMode = !isDark;
    setIsDark(newMode);
    localStorage.setItem("theme", newMode ? "dark" : "light");
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-orange-950/20 backdrop-blur-sm z-40 transition-opacity duration-300 md:hidden ${mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        onClick={() => setMobileOpen(false)}
      />

      <aside
        className={`fixed top-3 left-3 bottom-3 z-50 flex flex-col transition-[width,transform] duration-200 ease-out rounded-2xl
          ${collapsed ? "w-[64px]" : "w-[210px]"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-[calc(100%+12px)] md:translate-x-0"}
        `}
        style={{
          background: "rgba(255, 252, 248, 0.91)",
          backdropFilter: "blur(16px) saturate(140%)",
          WebkitBackdropFilter: "blur(16px) saturate(140%)",
          border: "1px solid rgba(255, 255, 255, 0.9)",
          boxShadow:
            "0 0 32px rgba(249,115,22,0.06), 0 16px 36px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.9)",
        }}
      >
        <div
          className={`flex items-center h-14 shrink-0 transition-all ${
            collapsed ? "justify-center px-2" : "justify-between px-3.5"
          }`}
        >
          <div
            onClick={() => collapsed && setCollapsed(false)}
            className={`flex items-center gap-3 cursor-pointer ${collapsed ? "justify-center" : ""}`}
            title={collapsed ? "Nhấn để mở rộng menu" : undefined}
          >
            <img
              src="/logo.svg"
              alt="Nexora Logo"
              className="w-8 h-8 object-contain shrink-0 transition-transform hover:scale-105"
            />
            {!collapsed && (
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base text-slate-800 tracking-tight whitespace-nowrap">
                  Nexora LMS
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleDarkMode();
                  }}
                  className="p-1 rounded-full hover:scale-115 active:scale-90 transition-all cursor-pointer group flex items-center justify-center"
                >
                  <Lightbulb
                    size={16}
                    className={
                      isDark
                        ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
                        : "text-slate-400 group-hover:text-amber-500 transition-colors"
                    }
                  />
                </button>
              </div>
            )}
          </div>

          {!collapsed && (
            <button
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-orange-500 hover:bg-orange-50 transition-all shrink-0 cursor-pointer"
              onClick={() => setCollapsed(true)}
              aria-label="Thu gọn thanh bên"
            >
              <ChevronLeft size={16} />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden px-2.5 pb-2 flex flex-col gap-4 custom-scrollbar">
          {Nav_Sidebar.map((group, groupIndex) => (
            <div
              key={group.title || groupIndex}
              className="flex flex-col gap-1"
            >
              {group.title && !collapsed && (
                <p className="text-[9px] font-black uppercase tracking-[0.16em] text-slate-400 px-3 mb-1">
                  {group.title}
                </p>
              )}

              {(group.items || (group.path ? [group] : []))
                .filter(
                  (item) => !item.roles || item.roles.includes(dashboard?.role),
                )
                .map((item) =>
                  item.children?.length ? (
                    <div key={item.name}>
                      <button
                        type="button"
                        onClick={() => {
                          if (collapsed) {
                            setCollapsed(false);
                            setMenuSelection({ path: location.pathname, open: true });
                          } else {
                            setMenuSelection({ path: location.pathname, open: !menuOpen });
                          }
                        }}
                        aria-expanded={menuOpen}
                        title={collapsed ? item.name : undefined}
                        className={`flex items-center rounded-2xl transition-all duration-200 cursor-pointer w-full ${collapsed ? "w-10 h-10 mx-auto justify-center" : "gap-2.5 px-3 py-2"} ${menuOpen ? "bg-orange-500/10 text-orange-600 font-bold" : "text-slate-600 hover:text-orange-600 hover:bg-white/60"}`}
                      >
                        {item.icon && <item.icon size={17} className="shrink-0" />}
                        {!collapsed && (
                          <>
                            <span className="text-xs font-semibold truncate text-left flex-1">
                              {item.name}
                            </span>
                            <ChevronDown
                              size={14}
                              className={`shrink-0 transition-transform ${menuOpen ? "rotate-180" : ""}`}
                            />
                          </>
                        )}
                      </button>
                      {menuOpen && !collapsed && (
                        <div className="ml-5 mt-1 flex flex-col gap-1 border-l border-orange-200 pl-2">
                          {item.children
                            .filter(
                              (child) =>
                                !child.roles || child.roles.includes(dashboard?.role),
                            )
                            .map((child) =>
                              child.path && child.path !== "#" ? (
                                <NavLink
                                  key={child.name}
                                  to={child.path}
                                  end
                                  onClick={handleNavClick}
                                  className={({ isActive }) =>
                                    `block rounded-xl px-3 py-2 text-xs no-underline transition-colors ${isActive ? "bg-orange-500/10 font-bold text-orange-600" : "text-slate-600 hover:bg-white/60 hover:text-orange-600"}`
                                  }
                                >
                                  {child.name}
                                </NavLink>
                              ) : (
                                <span
                                  key={child.name}
                                  className="block rounded-xl px-3 py-2 text-xs text-slate-400"
                                  title="Chưa có trang riêng"
                                >
                                  {child.name}
                                </span>
                              ),
                            )}
                        </div>
                      )}
                    </div>
                  ) : (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end
                    onClick={handleNavClick}
                    title={collapsed ? item.name : undefined}
                    className={({ isActive }) =>
                      `flex items-center rounded-2xl transition-all duration-200 ease-out cursor-pointer no-underline outline-none focus:outline-none select-none
                      ${
                        collapsed
                          ? "w-10 h-10 mx-auto justify-center"
                          : "gap-2.5 px-3 py-2 w-full"
                      }
                      ${
                        isActive
                          ? "font-bold shadow-xs"
                          : "text-slate-600 hover:text-orange-600 hover:bg-white/60"
                      }`
                    }
                    style={({ isActive }) => ({
                      textDecoration: "none",
                      outline: "none",
                      ...(isActive
                        ? {
                            background:
                              "linear-gradient(135deg, rgba(249,115,22,0.15), rgba(251,146,60,0.08))",
                            color: "#ea580c",
                          }
                        : {
                            color: "#475569",
                          }),
                    })}
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className="relative shrink-0 transition-colors flex items-center justify-center"
                          style={{ color: isActive ? "#ea580c" : "#64748b" }}
                        >
                          {item.icon && <item.icon size={17} />}
                          {collapsed &&
                            item.path === "cart" &&
                            cartItems?.length > 0 && (
                              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-orange-500 text-white text-[9px] font-black flex items-center justify-center shadow-xs">
                                {cartItems.length > 9 ? "9+" : cartItems.length}
                              </span>
                            )}
                        </span>
                        {!collapsed && (
                          <div className="flex items-center justify-between flex-1 min-w-0">
                            <span
                              className="text-xs font-semibold whitespace-nowrap truncate no-underline"
                              style={{
                                color: isActive ? "#ea580c" : "#334155",
                              }}
                            >
                              {item.name}
                            </span>
                            {item.path === "cart" && cartItems?.length > 0 && (
                              <span className="ml-auto px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black shadow-xs shrink-0">
                                {cartItems.length > 9 ? "9+" : cartItems.length}
                              </span>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </NavLink>
                  ),
                )}
            </div>
          ))}
        </nav>

        <div
          className={`px-2 pb-3 shrink-0 flex flex-col gap-1.5 pt-2 border-t border-orange-100/50 ${
            collapsed ? "items-center" : ""
          }`}
        >
          {collapsed && (
            <button
              onClick={() => setCollapsed(false)}
              className="w-10 h-10 mx-auto rounded-xl flex items-center justify-center text-slate-400 hover:text-orange-500 hover:bg-orange-50 transition-all cursor-pointer mb-1"
              title="Mở rộng menu"
            >
              <ChevronRight size={18} />
            </button>
          )}

          <div
            onClick={() => navigation("/profile")}
            className={`flex items-center rounded-2xl cursor-pointer hover:bg-orange-500/10 transition-colors ${
              collapsed ? "w-11 h-11 justify-center mx-auto" : "gap-3 px-3 py-2"
            }`}
            title="Xem thông tin cá nhân"
          >
            {dashboard?.avatar ? (
              <img
                src={dashboard?.avatar}
                className="w-8 h-8 rounded-xl object-cover border border-slate-200 shrink-0"
                alt="Avatar"
              />
            ) : (
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold text-white shrink-0"
                style={{
                  background: "linear-gradient(135deg, #f97316, #fb923c)",
                  boxShadow: "0 4px 10px rgba(249,115,22,0.3)",
                }}
              >
                {(dashboard?.name || "U")[0].toUpperCase()}
              </div>
            )}
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-sm font-bold text-slate-800 truncate">
                  {dashboard?.name || "Học viên"}
                </div>
                <div className="text-xs text-slate-400">
                  {dashboard?.role
                    ? dashboard?.role.charAt(0).toUpperCase() +
                      dashboard?.role.slice(1)
                    : "Student"}
                </div>
              </div>
            )}
          </div>

          <button
            className={`flex items-center rounded-2xl transition-all duration-200 ease-out text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer ${
              collapsed
                ? "w-11 h-11 justify-center mx-auto"
                : "gap-2.5 px-3 py-2 w-full"
            }`}
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("userId");
              navigation("/login");
            }}
            title={collapsed ? "Đăng xuất" : undefined}
          >
            <LogOut size={17} />
            {!collapsed && (
              <span className="text-sm font-semibold">Đăng xuất</span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
