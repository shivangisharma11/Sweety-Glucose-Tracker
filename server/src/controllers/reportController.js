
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

    const highest = Math.max(...values);
    const lowest = Math.min(...values);

    const average = Number(
        (
            values.reduce((sum, value) => sum + value, 0) /
            values.length
        ).toFixed(1)
    );

    return {
        highest,
        lowest,
        average,
        count: readings.length,
    };
};

// DAILY REPORT
export const getDailyReport = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { date } = req.query;

        if (!isValidDate(date)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date in YYYY-MM-DD format",
            });
        }

        const result = await pool.query(
            `SELECT id, reading_date::TEXT AS reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1 AND reading_date = $2
             ORDER BY
                CASE time_slot
                    WHEN 'morning' THEN 1
                    WHEN 'after_breakfast' THEN 2
                    WHEN 'after_lunch' THEN 3
                    WHEN 'after_dinner' THEN 4
                END`,
            [userId, date]
        );

        const stats = calculateStats(result.rows);

        return res.status(200).json({
            success: true,
            report_type: "daily",
            date,
            ...stats,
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

        const result = await pool.query(
            `SELECT reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1
               AND reading_date >= date_trunc('month', CURRENT_DATE)::date
               AND reading_date <= CURRENT_DATE
             ORDER BY reading_date ASC`,
            [userId]
        );

        const stats = calculateStats(result.rows);

        return res.status(200).json({
            success: true,
            report_type: "month_to_date",
            period: {
                start_date: new Date().toISOString().slice(0, 8) + "01",
                end_date: new Date().toISOString().slice(0, 10),
            },
            ...stats,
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

        const result = await pool.query(
            `SELECT reading_date, time_slot, value
             FROM readings
             WHERE user_id = $1
               AND reading_date >= date_trunc('month', CURRENT_DATE - INTERVAL '1 month')::date
               AND reading_date < date_trunc('month', CURRENT_DATE)::date
             ORDER BY reading_date ASC`,
            [userId]
        );

        const stats = calculateStats(result.rows);

        return res.status(200).json({
            success: true,
            report_type: "previous_month",
            ...stats,
        });
    } catch (error) {
        console.error("Previous-month report error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
