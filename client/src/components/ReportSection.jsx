
import { CalendarDays, Activity } from "lucide-react";
import StatCard from "./StatCard";

const timeSlotLabels = {
  morning: "Morning fasting",
  after_breakfast: "After breakfast",
  after_lunch: "After lunch",
  after_dinner: "After dinner",
};

const formatDate = (date) => {
  if (!date) return "";
  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
};

const ReportSection = ({ title, report, loading }) => {
const stats = report?.stats || report;
 const readings = report?.readings || [];
  const isDailyReport = report?.report_type === "daily";

  return (
    <section className="report-section">
      <div className="report-section-heading">
        <div>
          <h2>{title}</h2>
          {report?.period_start && report?.period_end && (
            <p>
              {formatDate(report.period_start)} – {formatDate(report.period_end)}
            </p>
          )}
          {report?.date && <p>{formatDate(report.date)}</p>}
        </div>
        <CalendarDays size={22} />
      </div>

      {loading ? (
        <p className="loading-text">Loading report...</p>
      ) : !stats || stats.count === 0 ? (
        <div className="report-empty">
          <Activity size={28} />
          <p>No readings available for this period.</p>
          <span>Add glucose readings to see your statistics.</span>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              type="highest"
              title="Highest"
              value={stats.highest}
              unit="mg/dL"
            />

            <StatCard
              type="lowest"
              title="Lowest"
              value={stats.lowest}
              unit="mg/dL"
            />

            <StatCard
              type="average"
              title="Average"
              value={Number(stats.average).toFixed(1)}
              unit="mg/dL"
            />

            <StatCard
              type="total"
              title="Total readings"
              value={stats.count}
              unit="readings"
            />
          </div>

          {isDailyReport && (
            <div className="daily-readings">
              <h3>Readings for this day</h3>

              <div className="daily-readings-list">
                {readings.map((reading) => (
                  <div className="daily-reading-item" key={reading.id}>
                    <div className="daily-reading-info">
                      <span className="daily-reading-dot" />
                      <div>
                        <strong>
                          {timeSlotLabels[reading.time_slot] ||
                            reading.time_slot}
                        </strong>
                        <span>{formatDate(reading.reading_date)}</span>
                      </div>
                    </div>

                    <div className="daily-reading-value">
                      <strong>{reading.value}</strong>
                      <span>mg/dL</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};

export default ReportSection;
