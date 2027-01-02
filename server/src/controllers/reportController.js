
import pool from "../config/db.js";

// Validate date format and actual calendar date
const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};

// Calculate glucose statistics
const calculateStats = (readings) => {
    if (readings.length === 0) {
        return {
            highest: null,
            lowest: null,
            average: null,
            count: 0,
        };
    }

    const values = readings.map((reading) => Number(reading.value));

    return {
        highest: Math.max(...values),
        lowest: Math.min(...values),
        average: Number(
            (
                values.reduce((sum, value) => sum + value, 0) /
                values.length
            ).toFixed(1)
        ),
        count: readings.length,
    };
};

// Get the selected date or use today's date
const getReportDate = (date) => {
    if (date === undefined) {
        return new Date().toISOString().slice(0, 10);
    }

    return date;
};

// DAILY REPORT
export const getDailyReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const date = getReportDate(req.query.date);

        if (!isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date in YYYY-MM-DD format",
            });
        }

        const result = await pool.query(
            `SELECT id, reading_date::TEXT AS reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2::date
             ORDER BY
                CASE time_slot
                    WHEN 'morning' THEN 1
                    WHEN 'after_breakfast' THEN 2
                    WHEN 'after_lunch' THEN 3
                    WHEN 'after_dinner' THEN 4
                END`,
            [userId, date]
        );

        return res.status(200).json({
            success: true,
            report_type: "daily",
            date,
            ...calculateStats(result.rows),
            readings: result.rows,
        });
    } catch (error) {
        console.error("Daily report error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// MONTH-TO-DATE REPORT
export const getMonthToDateReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const date = getReportDate(req.query.date);

        if (!isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date in YYYY-MM-DD format",
            });
        }

        const startDate = `${date.slice(0, 7)}-01`;

        const result = await pool.query(
            `SELECT reading_date::TEXT AS reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1
               AND reading_date >= $2::date
               AND reading_date <= $3::date
             ORDER BY reading_date ASC`,
            [userId, startDate, date]
        );

        return res.status(200).json({
            success: true,
            report_type: "month_to_date",
            period_start: startDate,
            period_end: date,
            ...calculateStats(result.rows),
        });
    } catch (error) {
        console.error("Month-to-date report error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// PREVIOUS MONTH REPORT
export const getPreviousMonthReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const date = getReportDate(req.query.date);

        if (!isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date in YYYY-MM-DD format",
            });
        }

        const selectedMonth = new Date(`${date}T00:00:00.000Z`);

        const previousMonthStart = new Date(
            Date.UTC(
                selectedMonth.getUTCFullYear(),
                selectedMonth.getUTCMonth() - 1,
                1
            )
        );

        const currentMonthStart = new Date(
            Date.UTC(
                selectedMonth.getUTCFullYear(),
                selectedMonth.getUTCMonth(),
                1
            )
        );

        const formatDate = (value) => value.toISOString().slice(0, 10);

        const startDate = formatDate(previousMonthStart);
        const endExclusive = formatDate(currentMonthStart);

        const previousMonthEnd = formatDate(
            new Date(currentMonthStart.getTime() - 86400000)
        );

        const result = await pool.query(
            `SELECT reading_date::TEXT AS reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1
               AND reading_date >= $2::date
               AND reading_date < $3::date
             ORDER BY reading_date ASC`,
            [userId, startDate, endExclusive]
        );

        return res.status(200).json({
            success: true,
            report_type: "previous_month",
            period_start: startDate,
            period_end: previousMonthEnd,
            ...calculateStats(result.rows),
        });
    } catch (error) {
        console.error("Previous-month report error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
