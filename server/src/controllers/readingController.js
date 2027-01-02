
import pool from "../config/db.js";

const VALID_TIME_SLOTS = [
    "morning",
    "after_breakfast",
    "after_lunch",
    "after_dinner",
];

// Validate date format and prevent future dates
const isValidDate = (date) => {
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00.000Z`);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== date
    ) {
        return false;
    }

    const now = new Date();
    const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");

    return date <= today;
};

const validateReading = ({ reading_date, time_slot, value }) => {
    if (!reading_date || !time_slot || value === undefined || value === null) {
        return "Reading date, time slot and glucose value are required";
    }

    if (!isValidDate(reading_date)) {
        return "Please provide a valid date that is not in the future";
    }

    if (!VALID_TIME_SLOTS.includes(time_slot)) {
        return "Invalid time slot";
    }

    if (!Number.isInteger(value) || value < 40 || value > 600) {
        return "Glucose value must be an integer between 40 and 600 mg/dL";
    }

    return null;
};

// CREATE READING
export const createReading = async (req, res) => {
    try {
        const { reading_date, time_slot, value } = req.body;
        const userId = req.user.userId;

        const validationError = validateReading(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError,
            });
        }

        // Enforce maximum four readings per user per day
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS count
             FROM readings
             WHERE user_id = $1 AND reading_date = $2`,
            [userId, reading_date]
        );

        if (countResult.rows[0].count >= 4) {
            return res.status(400).json({
                success: false,
                message: "Maximum four readings are allowed per day",
            });
        }

        const result = await pool.query(
            `INSERT INTO readings (user_id, reading_date, time_slot, value)
             VALUES ($1, $2, $3, $4)
             RETURNING id, user_id, reading_date::text AS reading_date,
                       time_slot, value, created_at, updated_at`,
            [userId, reading_date, time_slot, value]
        );

        return res.status(201).json({
            success: true,
            message: "Glucose reading added successfully",
            reading: result.rows[0],
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "A reading for this time slot already exists on this date",
            });
        }

        console.error("Create reading error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// GET ALL READINGS FOR LOGGED-IN USER
export const getReadings = async (req, res) => {
    try {
        const userId = req.user.userId;

        const result = await pool.query(
            `SELECT id, user_id, reading_date::text AS reading_date,
                    time_slot, value, created_at, updated_at
             FROM readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            count: result.rows.length,
            readings: result.rows,
        });
    } catch (error) {
        console.error("Get readings error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// GET SINGLE READING
export const getReadingById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const readingId = Number(req.params.id);

        if (!Number.isInteger(readingId) || readingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID",
            });
        }

        const result = await pool.query(
            `SELECT id, user_id, reading_date::text AS reading_date,
                    time_slot, value, created_at, updated_at
             FROM readings
             WHERE id = $1 AND user_id = $2`,
            [readingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found",
            });
        }

        return res.status(200).json({
            success: true,
            reading: result.rows[0],
        });
    } catch (error) {
        console.error("Get reading error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// UPDATE READING
export const updateReading = async (req, res) => {
    try {
        const userId = req.user.userId;
        const readingId = Number(req.params.id);
        const { reading_date, time_slot, value } = req.body;

        if (!Number.isInteger(readingId) || readingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID",
            });
        }

        const validationError = validateReading(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError,
            });
        }

        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING id, user_id, reading_date::text AS reading_date,
                       time_slot, value, created_at, updated_at`,
            [reading_date, time_slot, value, readingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Glucose reading updated successfully",
            reading: result.rows[0],
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "A reading for this time slot already exists on this date",
            });
        }

        console.error("Update reading error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// DELETE READING
export const deleteReading = async (req, res) => {
    try {
        const userId = req.user.userId;
        const readingId = Number(req.params.id);

        if (!Number.isInteger(readingId) || readingId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid reading ID",
            });
        }

        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [readingId, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Reading not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Glucose reading deleted successfully",
        });
    } catch (error) {
        console.error("Delete reading error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
