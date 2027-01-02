
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import pool from "../src/config/db.js";
import { createReading } from "../src/controllers/readingController.js";

function createMocks(body) {
    const req = {
        body,
        user: { userId: 1 },
    };

    const res = {
        statusCode: null,
        body: null,

        status(code) {
            this.statusCode = code;
            return this;
        },

        json(data) {
            this.body = data;
            return this;
        },
    };

    return { req, res };
}

describe("Reading Controller - Create Reading", () => {
    it("should reject missing required fields", async (t) => {
        const queryMock = t.mock.method(pool, "query");
        const { req, res } = createMocks({});

        await createReading(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(
            res.body.message,
            "Reading date, time slot and glucose value are required"
        );
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should reject an invalid date", async (t) => {
        const queryMock = t.mock.method(pool, "query");
        const { req, res } = createMocks({
            reading_date: "2027-02-30",
            time_slot: "morning",
            value: 100,
        });

        await createReading(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should reject a future date", async (t) => {
        const queryMock = t.mock.method(pool, "query");
        const { req, res } = createMocks({
            reading_date: "2099-01-01",
            time_slot: "morning",
            value: 100,
        });

        await createReading(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.message, /future/);
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should reject an invalid time slot", async (t) => {
        const queryMock = t.mock.method(pool, "query");
        const { req, res } = createMocks({
            reading_date: "2020-01-01",
            time_slot: "afternoon",
            value: 100,
        });

        await createReading(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(res.body.message, "Invalid time slot");
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should reject glucose values outside 40–600", async (t) => {
        const queryMock = t.mock.method(pool, "query");
        const { req, res } = createMocks({
            reading_date: "2020-01-01",
            time_slot: "morning",
            value: 39,
        });

        await createReading(req, res);

        assert.equal(res.statusCode, 400);
        assert.match(res.body.message, /between 40 and 600/);
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should reject decimal glucose values", async (t) => {
        const queryMock = t.mock.method(pool, "query");
        const { req, res } = createMocks({
            reading_date: "2020-01-01",
            time_slot: "morning",
            value: 105.5,
        });

        await createReading(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should successfully create a valid reading", async (t) => {
        const queryMock = t.mock.method(
            pool,
            "query",
            async (sql) => {
                if (sql.includes("COUNT(*)")) {
                    return { rows: [{ count: 0 }] };
                }

                return {
                    rows: [{
                        id: 10,
                        user_id: 1,
                        reading_date: "2020-01-01",
                        time_slot: "morning",
                        value: 105,
                    }],
                };
            }
        );

        const { req, res } = createMocks({
            reading_date: "2020-01-01",
            time_slot: "morning",
            value: 105,
        });

        await createReading(req, res);

        assert.equal(res.statusCode, 201);
        assert.equal(res.body.success, true);
        assert.equal(res.body.reading.value, 105);
        assert.equal(queryMock.mock.callCount(), 2);
    });
});
