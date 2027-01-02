
import { Activity, Pencil, Trash2 } from "lucide-react";

const timeSlotLabels = {
  morning: "Morning fasting",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

const ReadingsList = ({ readings, onEdit, onDelete }) => {
  if (!readings.length) {
    return (
      <div className="readings-empty">
        <Activity size={36} />
        <h3>No readings yet</h3>
        <p>Add your first glucose reading to start tracking your progress.</p>
      </div>
    );
  }

  return (
    <div className="readings-list">
      {readings.map((reading) => (
        <div className="reading-item" key={reading.id}>
          <div className="reading-info">
            <div className="reading-icon">
              <Activity size={20} />
            </div>

            <div>
              <h3>{timeSlotLabels[reading.time_slot] || reading.time_slot}</h3>
              <p>
                {new Date(`${reading.reading_date.slice(0, 10)}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }
                )}
              </p>
            </div>
          </div>

          <div className="reading-value">
            <strong>{reading.value}</strong>
            <span>mg/dL</span>
          </div>

          <div className="reading-actions">
            <button
              type="button"
              onClick={() => onEdit(reading)}
              aria-label="Edit reading"
              title="Edit reading"
            >
              <Pencil size={17} />
            </button>

            <button
              type="button"
              onClick={() => onDelete(reading.id)}
              aria-label="Delete reading"
              title="Delete reading"
            >
              <Trash2 size={17} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReadingsList;
