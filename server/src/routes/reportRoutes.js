import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport,
} from "../controllers/reportController.js";

const router = express.Router();

// All report endpoints require authentication
router.use(authMiddleware);

// Daily report: /api/reports/daily?date=2027-01-01
router.get("/daily", getDailyReport);

// Month-to-date report
router.get("/month-to-date", getMonthToDateReport);

// Previous month report
router.get("/previous-month", getPreviousMonthReport);

export default router;