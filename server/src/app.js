import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
//import authMiddleware from "./middleware/authMiddleware.js";
import readingRoutes from "./routes/readingRoutes.js";
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/readings", readingRoutes);

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Sweety API is running",
    });
});



export default app;