import dotenv from "dotenv";
import app from "../app.js";
import pool from "../config/db.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, () => {
            console.log(`Sweety API running on port ${PORT}`);
        });
    }  catch (error) {
    console.error("Failed to start server:", error);
    console.error("Error code:", error.code);
    console.error("Error stack:", error.stack);
    process.exit(1);
}
};

startServer();