
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import pool from "../src/config/db.js";

dotenv.config();

const DEMO_USER = {
    name: "Demo User",
    email: "demo@sweety.app",
    password: "Demo@12345",
};

const sampleReadings = [
    { date: "2026-12-29", slot: "morning", value: 105 },
    { date: "2026-12-29", slot: "after_breakfast", value: 142 },
    { date: "2026-12-29", slot: "after_lunch", value: 156 },
    { date: "2026-12-29", slot: "after_dinner", value: 131 },

    { date: "2026-12-30", slot: "morning", value: 98 },
    { date: "2026-12-30", slot: "after_breakfast", value: 136 },
    { date: "2026-12-30", slot: "after_lunch", value: 149 },
    { date: "2026-12-30", slot: "after_dinner", value: 125 },

    { date: "2026-12-31", slot: "morning", value: 110 },
    { date: "2026-12-31", slot: "after_breakfast", value: 145 },
    { date: "2026-12-31", slot: "after_lunch", value: 160 },
    { date: "2026-12-31", slot: "after_dinner", value: 138 },

    { date: "2027-01-01", slot: "morning", value: 102 },
    { date: "2027-01-01", slot: "after_breakfast", value: 139 },
    { date: "2027-01-01", slot: "after_lunch", value: 151 },
    { date: "2027-01-01", slot: "after_dinner", value: 129 },
];

async function seedDatabase() {
    try {
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE email = $1",
            [DEMO_USER.email]
        );

        let userId;

        if (existingUser.rows.length > 0) {
            userId = existingUser.rows[0].id;
            console.log("Demo user already exists.");
        } else {
            const hashedPassword = await bcrypt.hash(DEMO_USER.password, 12);

            const result = await pool.query(
                `INSERT INTO users (name, email, password)
                 VALUES ($1, $2, $3)
                 RETURNING id`,
                [DEMO_USER.name, DEMO_USER.email, hashedPassword]
            );

            userId = result.rows[0].id;
            console.log("Demo user created.");
        }

        let insertedCount = 0;

        for (const reading of sampleReadings) {
            const result = await pool.query(
                `INSERT INTO readings (user_id, reading_date, time_slot, value)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, reading_date, time_slot) DO NOTHING
                 RETURNING id`,
                [userId, reading.date, reading.slot, reading.value]
            );

            if (result.rowCount > 0) {
                insertedCount++;
            }
        }

        console.log(`Seed completed. ${insertedCount} new readings inserted.`);
        console.log(`Demo email: ${DEMO_USER.email}`);
        console.log(`Demo password: ${DEMO_USER.password}`);
    } catch (error) {
        console.error("Seed failed:", error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

seedDatabase();
