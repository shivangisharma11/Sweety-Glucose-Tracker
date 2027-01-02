
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  ArrowRight,
  Activity,
  Droplets,
  CalendarDays,
  Clock3,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { getReadings, deleteReading } from "../services/readingService";
import ReadingForm from "../components/ReadingForm";
import ReadingsList from "../components/ReadingsList";
import ConfirmModal from "../components/ConfirmModal";
import GlucoseChart from "../components/GlucoseChart";

const getLocalDateKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getReadingDateKey = (date) => String(date || "").slice(0, 10);

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const [year, month, day] = String(date).slice(0, 10).split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatSlot = (slot = "") => {
  const labels = {
    morning: "Fasting / Morning",
    after_breakfast: "After breakfast",
    after_lunch: "After lunch",
    after_dinner: "After dinner",
  };

  return labels[slot] || slot.replaceAll("_", " ");
};

const Dashboard = () => {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReadingId, setDeletingReadingId] = useState(null);

  const today = getLocalDateKey();

 const fetchReadings = useCallback(async () => {
  try {
    const response = await getReadings();
    console.log("API readings:", response.readings);

    setReadings(response.readings || []);
    setError("");
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to load your readings."
    );
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
  const timer = setTimeout(() => {
    fetchReadings();
  }, 0);

  return () => clearTimeout(timer);
}, [fetchReadings]);

  const refreshDashboard = async () => {
    await fetchReadings();
  };

  const sortedReadings = useMemo(() => {
    return [...readings].sort(
      (a, b) =>
        new Date(b.reading_date).getTime() -
          new Date(a.reading_date).getTime() ||
        Number(b.id) - Number(a.id)
    );
  }, [readings]);

  const latestReadings = sortedReadings.slice(0, 5);

  const latestReading = sortedReadings[0];

  const todayReadings = readings.filter(
    (reading) => getReadingDateKey(reading.reading_date) === today
  );

  const todayAverage = todayReadings.length
    ? Math.round(
        todayReadings.reduce(
          (total, reading) => total + Number(reading.value),
          0
        ) / todayReadings.length
      )
    : null;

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

    try {
      await deleteReading(deletingReadingId);
      setDeletingReadingId(null);
      await refreshDashboard();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete this reading."
      );
      setDeletingReadingId(null);
    }
  };

  const currentDate = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="dashboard-page premium-dashboard">
      <main className="dashboard-content">
        {/* Welcome section */}
        <section className="welcome-section">
          <div>
            <div className="welcome-eyebrow">
              <Sparkles size={15} />
              YOUR PERSONAL HEALTH SPACE
            </div>

            <h1>Your health, at a glance.</h1>

            <p>
              Small steps and consistent tracking make a difference.
            </p>

            <div className="welcome-date">
              <CalendarDays size={15} />
              <span>{currentDate}</span>
            </div>
          </div>

          <button className="premium-add-button" onClick={handleAdd}>
            <Plus size={19} />
            Add reading
          </button>
        </section>

        {error && <div className="error-message">{error}</div>}

        {/* Latest reading hero */}
        <section className="glucose-hero">
          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />

          <div className="hero-content">
            <div className="hero-topline">
              <span className="hero-label">
                <Activity size={16} />
                LATEST GLUCOSE READING
              </span>

              <span className="hero-date">
                {latestReading
                  ? formatDate(latestReading.reading_date)
                  : "Your daily overview"}
              </span>
            </div>

            {loading ? (
              <div className="hero-empty">
                <p>Loading your latest reading...</p>
              </div>
            ) : latestReading ? (
              <div className="hero-reading">
                <div>
                  <div className="hero-value">
                    {latestReading.value}
                    <span>mg/dL</span>
                  </div>

                  <p className="hero-slot">
                    <Clock3 size={15} />
                    {formatSlot(latestReading.time_slot)}
                  </p>
                </div>

                <div className="hero-icon">
                  <Droplets size={36} />
                </div>
              </div>
            ) : (
              <div className="hero-empty">
                <h2>Your first reading starts here.</h2>
                <p>Add a glucose reading to see your overview.</p>
              </div>
            )}

            <div className="hero-footer">
              <span>Every reading is a step towards better awareness.</span>
              <Activity size={18} />
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card peach-stat">
            <div className="stat-card-heading">
              <span>Today's average</span>
              <div className="dashboard-stat-icon">
                <TrendingUp size={19} />
              </div>
            </div>

            <div className="dashboard-stat-value">
              {todayAverage ?? "—"}
              {todayAverage !== null && <span>mg/dL</span>}
            </div>

            <p>
              {todayReadings.length
                ? `Based on ${todayReadings.length} reading${todayReadings.length > 1 ? "s" : ""} today`
                : "No readings recorded today"}
            </p>
          </div>

          <div className="dashboard-stat-card lavender-stat">
            <div className="stat-card-heading">
              <span>Today's readings</span>
              <div className="dashboard-stat-icon">
                <Droplets size={19} />
              </div>
            </div>

            <div className="dashboard-stat-value">
              {todayReadings.length}
            </div>

            <p>Readings logged today</p>
          </div>

          <div className="dashboard-stat-card cream-stat">
            <div className="stat-card-heading">
              <span>Total readings</span>
              <div className="dashboard-stat-icon">
                <CalendarDays size={19} />
              </div>
            </div>

            <div className="dashboard-stat-value">{readings.length}</div>

            <p>Your complete reading history</p>
          </div>
        </section>

        {/* Glucose chart */}
        <section className="dashboard-chart-card">
          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">YOUR PROGRESS</span>
              <h2>Glucose trends</h2>
              <p>Explore how your readings change over time.</p>
            </div>

            <div className="section-heading-icon">
              <TrendingUp size={21} />
            </div>
          </div>

          <GlucoseChart readings={readings} />
        </section>

        {/* Recent readings */}
        <section className="readings-section dashboard-recent-card">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">YOUR ACTIVITY</span>
              <h2>Recent readings</h2>
              <span>
                {readings.length} total reading
                {readings.length === 1 ? "" : "s"}
              </span>
            </div>

            {readings.length > 0 && (
              <Link to="/readings" className="view-all-link">
                View all
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {loading ? (
            <p className="loading-text">Loading your readings...</p>
          ) : (
            <ReadingsList
              readings={latestReadings}
              onEdit={handleEdit}
              onDelete={setDeletingReadingId}
            />
          )}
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
