
import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";

import {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading,
} from "../controllers/readingController.js";

const router = express.Router();

// All reading routes require authentication
router.use(authMiddleware);

router.post("/", createReading);
router.get("/", getReadings);
router.get("/:id", getReadingById);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);

export default router;
