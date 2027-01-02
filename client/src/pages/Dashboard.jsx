
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, LogOut, Plus, BarChart3 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getReadings, deleteReading } from "../services/readingService";
import {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} from "../services/reportService";
import ReadingForm from "../components/ReadingForm";
import ReadingsList from "../components/ReadingsList";
import ConfirmModal from "../components/ConfirmModal";
import ReportSection from "../components/ReportSection";
import GlucoseChart from "../components/GlucoseChart";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReadingId, setDeletingReadingId] = useState(null);

  const [selectedDate, setSelectedDate] = useState(() => {
    return localStorage.getItem("selectedReportDate") || getToday();
  });

  const [dailyReport, setDailyReport] = useState(null);
  const [monthReport, setMonthReport] = useState(null);
  const [previousMonthReport, setPreviousMonthReport] = useState(null);

  const [dailyLoading, setDailyLoading] = useState(true);
  const [monthLoading, setMonthLoading] = useState(true);
  const [previousMonthLoading, setPreviousMonthLoading] = useState(true);

  const [reportError, setReportError] = useState("");

  const fetchReadings = useCallback(async () => {
    try {
      setError("");
      const response = await getReadings();
      setReadings(response.readings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your readings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDailyReport = useCallback(async () => {
    setDailyLoading(true);
    try {
      const response = await getDailyReport(selectedDate);
      setDailyReport(response);
    } catch (err) {
      setReportError(
        err.response?.data?.message || "Unable to load the daily report."
      );
      setDailyReport(null);
    } finally {
      setDailyLoading(false);
    }
  }, [selectedDate]);

  const fetchMonthReport = useCallback(async () => {
    setMonthLoading(true);
    try {
      const response = await getMonthToDateReport(selectedDate);
      setMonthReport(response);
    } catch (err) {
      setReportError(
        err.response?.data?.message || "Unable to load the monthly report."
      );
      setMonthReport(null);
    } finally {
      setMonthLoading(false);
    }
  }, [selectedDate]);

  const fetchPreviousMonthReport = useCallback(async () => {
    setPreviousMonthLoading(true);
    try {
      const response = await getPreviousMonthReport(selectedDate);
      setPreviousMonthReport(response);
    } catch (err) {
      setReportError(
        err.response?.data?.message ||
          "Unable to load the previous month's report."
      );
      setPreviousMonthReport(null);
    } finally {
      setPreviousMonthLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    const task = Promise.resolve().then(fetchReadings);
    return () => {
      task.catch(() => {});
    };
  }, [fetchReadings]);

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchMonthReport();
      fetchPreviousMonthReport();
    });
  }, [fetchMonthReport, fetchPreviousMonthReport]);

  useEffect(() => {
    Promise.resolve().then(fetchDailyReport);
  }, [fetchDailyReport]);

  const refreshDashboard = async () => {
    await Promise.all([
      fetchReadings(),
      fetchDailyReport(),
      fetchMonthReport(),
      fetchPreviousMonthReport(),
    ]);
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleAdd = () => {
    setEditingReading(null);
    setShowForm(true);
  };

  const handleEdit = (reading) => {
    setEditingReading(reading);
    setShowForm(true);
  };

  const handleDelete = async () => {
    if (!deletingReadingId) return;

    await deleteReading(deletingReadingId);
    setDeletingReadingId(null);
    await refreshDashboard();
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
        <div className="dashboard-title-row">
          <div>
            <h1>Your glucose dashboard</h1>
            <p>Keep track of your readings and monitor your progress.</p>
          </div>

          <button className="add-reading-button" onClick={handleAdd}>
            <Plus size={18} />
            Add reading
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <section className="readings-section">
          <div className="section-heading">
            <h2>Your readings</h2>
            <span>{readings.length} total</span>
          </div>

          {loading ? (
            <p className="loading-text">Loading your readings...</p>
          ) : (
            <ReadingsList
              readings={readings}
              onEdit={handleEdit}
              onDelete={setDeletingReadingId}
            />
          )}
        </section>

        <GlucoseChart readings={readings} />

        <section className="reports-container">
          <div className="reports-heading">
            <div>
              <h2>
                <BarChart3 size={23} />
                Glucose reports
              </h2>
              <p>Understand your glucose trends over time.</p>
            </div>
          </div>

          {reportError && (
            <div className="error-message">{reportError}</div>
          )}

          <div className="daily-report-controls">
            <label htmlFor="report-date">Select a date</label>
            <input
              id="report-date"
              type="date"
              max={getToday()}
              value={selectedDate}
              onChange={(event) => {
                const date = event.target.value;
                setSelectedDate(date);
                localStorage.setItem("selectedReportDate", date);
              }}
            />
          </div>

          <ReportSection
            title="Daily report"
            report={dailyReport}
            loading={dailyLoading}
          />

          <ReportSection
            title="Month-to-date report"
            report={monthReport}
            loading={monthLoading}
          />

          <ReportSection
            title="Previous month report"
            report={previousMonthReport}
            loading={previousMonthLoading}
          />
        </section>
      </main>

      {showForm && (
        <ReadingForm
          reading={editingReading}
          onClose={() => {
            setShowForm(false);
            setEditingReading(null);
          }}
          onSuccess={refreshDashboard}
        />
      )}

      {deletingReadingId && (
        <ConfirmModal
          title="Delete this reading?"
          message="Are you sure you want to delete this glucose reading? This action cannot be undone."
          onConfirm={handleDelete}
          onClose={() => setDeletingReadingId(null)}
        />
      )}
    </div>
  );
};

export default Dashboard;
