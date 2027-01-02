
import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { getReadings, deleteReading } from "../services/readingService";
import ReadingForm from "../components/ReadingForm";
import ReadingsList from "../components/ReadingsList";
import ConfirmModal from "../components/ConfirmModal";

const Readings = () => {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReadingId, setDeletingReadingId] = useState(null);

  const fetchReadings = useCallback(async () => {
    try {
      const response = await getReadings();

      const sortedReadings = [...(response.readings || [])].sort(
        (a, b) =>
          new Date(b.reading_date).getTime() -
            new Date(a.reading_date).getTime() ||
          Number(b.id) - Number(a.id)
      );

      setReadings(sortedReadings);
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
      await fetchReadings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to delete this reading."
      );
      setDeletingReadingId(null);
    }
  };

  return (
    <div className="dashboard-page">
      <main className="dashboard-content">
        <div className="dashboard-title-row">
          <div>
            <h1>Your readings</h1>
            <p>View and manage all your glucose readings.</p>
          </div>

          <button className="add-reading-button" onClick={handleAdd}>
            <Plus size={18} />
            Add reading
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <section className="readings-section">
          <div className="section-heading">
            <h2>All readings</h2>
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
      </main>

      {showForm && (
        <ReadingForm
          reading={editingReading}
          onClose={() => {
            setShowForm(false);
            setEditingReading(null);
          }}
          onSuccess={async () => {
            setShowForm(false);
            setEditingReading(null);
            await fetchReadings();
          }}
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

export default Readings;
