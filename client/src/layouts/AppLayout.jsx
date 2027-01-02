import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Droplet,
  Activity,
  LayoutDashboard,
  ClipboardList,
  ChartNoAxesCombined,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const BrandLogo = () => (
  <div className="brand-mark">
    <Droplet size={23} strokeWidth={2.5} />
    <Activity className="brand-pulse" size={12} strokeWidth={3} />
  </div>
);

const AppLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const closeSidebar = () => setSidebarOpen(false);

  const navigation = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Your Readings", path: "/readings", icon: ClipboardList },
    { label: "Reports", path: "/reports", icon: ChartNoAxesCombined },
  ];

  return (
    <div
      className={`app-layout ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}
    >
      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      )}

      <aside className={`app-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <BrandLogo />
          <span>Sweety</span>

          <button
            className="sidebar-close"
            onClick={closeSidebar}
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-menu-heading">
          <span className="sidebar-label">MENU</span>

          <button
            className="sidebar-collapse-button"
            onClick={() => setSidebarCollapsed((previous) => !previous)}
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? (
              <ChevronRight size={17} />
            ) : (
              <ChevronLeft size={17} />
            )}
          </button>
        </div>

        <nav className="sidebar-nav">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={closeSidebar}
              title={sidebarCollapsed ? label : undefined}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className="sidebar-profile-button"
            onClick={() => setProfileMenuOpen((previous) => !previous)}
            aria-expanded={profileMenuOpen}
          >
            <div className="sidebar-user">
              <div className="sidebar-avatar">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </div>

              <div className="sidebar-user-info">
                <strong>{user?.name || "User"}</strong>
                <span>My account</span>
              </div>

              <ChevronDown
                className={`profile-chevron ${profileMenuOpen ? "open" : ""}`}
                size={17}
              />
            </div>
          </button>

          {profileMenuOpen && (
            <button className="sidebar-logout" onClick={handleLogout}>
              <LogOut size={18} />
              <span>Logout</span>
            </button>
          )}
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={22} />
          </button>

          <div className="topbar-brand">
            <BrandLogo />
            <span>Sweety</span>
          </div>

          <span className="topbar-greeting">
            Hi, {user?.name || "there"}
          </span>
        </header>

        <main className="app-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;