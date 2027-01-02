
import { useAuth } from "../context/AuthContext";
import { Activity, LogOut } from "lucide-react";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="brand">
          <Activity size={28} />
          <span>Sweety</span>
        </div>

        <div className="user-section">
          <span>Hi, {user?.name || "there"}</span>
          <button onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <h1>Your glucose dashboard</h1>
        <p>Keep track of your readings and monitor your progress.</p>

        <div className="dashboard-placeholder">
          <Activity size={36} />
          <h2>Your health journey starts here</h2>
          <p>Your glucose readings and reports will appear here.</p>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
