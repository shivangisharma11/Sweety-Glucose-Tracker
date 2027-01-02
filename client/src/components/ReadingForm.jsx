
import { useState } from "react";
import { createReading, updateReading } from "../services/readingService";
import { X, Plus, Save } from "lucide-react";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const ReadingForm = ({ onClose, onSuccess, reading = null }) => {
  const [formData, setFormData] = useState({
    reading_date: reading?.reading_date?.slice(0, 10) || getToday(),
    time_slot: reading?.time_slot || "morning",
    value: reading?.value?.toString() || "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [closing, setClosing] = useState(false);

  const isEditing = Boolean(reading);
const handleClose = (force = false) => {
  if (closing || (loading && !force)) return;
    setClosing(true);
    setTimeout(onClose, 220);
  };

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const glucoseValue = Number(formData.value);

    if (!Number.isInteger(glucoseValue) || glucoseValue < 40 || glucoseValue > 600) {
      setError("Glucose value must be an integer between 40 and 600 mg/dL.");
      return;
    }

    if (formData.reading_date > getToday()) {
      setError("Reading date cannot be in the future.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...formData,
        value: glucoseValue,
      };
//console.log("Submitting reading payload:", payload);
      if (isEditing) {
        await updateReading(reading.id, payload);
      } else {
        await createReading(payload);
      }

      await onSuccess();
      handleClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save reading. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`modal-overlay ${closing ? "closing" : ""}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div className={`reading-modal ${closing ? "closing" : ""}`}>
        <div className="modal-header">
          <div>
            <h2>{isEditing ? "Edit glucose reading" : "Add glucose reading"}</h2>
            <p>
              {isEditing
                ? "Update your recorded glucose level."
                : "Record your blood glucose level."}
            </p>
          </div>

          <button
            type="button"
            className="close-button"
            onClick={handleClose}
            aria-label="Close form"
          >
            <X size={20} />
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <label htmlFor="reading_date">Reading date</label>
          <input
            id="reading_date"
            name="reading_date"
            type="date"
            value={formData.reading_date}
            max={getToday()}
            onChange={handleChange}
            required
          />

          <label htmlFor="time_slot">Time slot</label>
          <select
            id="time_slot"
            name="time_slot"
            value={formData.time_slot}
            onChange={handleChange}
            required
          >
            <option value="morning">Morning fasting</option>
            <option value="after_breakfast">After breakfast</option>
            <option value="after_lunch">After lunch</option>
            <option value="after_dinner">After dinner</option>
          </select>

          <label htmlFor="value">Glucose level (mg/dL)</label>
          <input
            id="value"
            name="value"
            type="number"
            min="40"
            max="600"
            step="1"
            placeholder="e.g. 110"
            value={formData.value}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={loading || closing}>
            {isEditing ? <Save size={18} /> : <Plus size={18} />}
            {loading
              ? "Saving..."
              : isEditing
                ? "Update reading"
                : "Save reading"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ReadingForm;
