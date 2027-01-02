
import { useCallback, useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} from "../services/reportService";
import ReportSection from "../components/ReportSection";

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const Reports = () => {
  const [selectedDate, setSelectedDate] = useState(
    () => localStorage.getItem("selectedReportDate") || getToday()
  );

  const [dailyReport, setDailyReport] = useState(null);
  const [monthReport, setMonthReport] = useState(null);
  const [previousMonthReport, setPreviousMonthReport] = useState(null);

  const [dailyLoading, setDailyLoading] = useState(true);
  const [monthLoading, setMonthLoading] = useState(true);
  const [previousMonthLoading, setPreviousMonthLoading] = useState(true);

  const [reportError, setReportError] = useState("");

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
    const timer = setTimeout(() => {
      fetchDailyReport();
      fetchMonthReport();
      fetchPreviousMonthReport();
    }, 0);

    return () => clearTimeout(timer);
  }, [
    fetchDailyReport,
    fetchMonthReport,
    fetchPreviousMonthReport,
  ]);

  const handleDateChange = (event) => {
    const date = event.target.value;

    if (!date) return;

    setReportError("");
    setSelectedDate(date);
    localStorage.setItem("selectedReportDate", date);
  };

  return (
    <div className="dashboard-page">
      <main className="dashboard-content">
        <section className="reports-container">
          <div className="reports-heading">
            <div>
              <h1>
                <BarChart3 size={25} />
                Glucose reports
              </h1>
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
              onChange={handleDateChange}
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
    </div>
  );
};

export default Reports;
