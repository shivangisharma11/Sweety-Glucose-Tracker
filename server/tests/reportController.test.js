
import { describe, it } from "node:test";
import assert from "node:assert/strict";

import pool from "../src/config/db.js";

import {
    getDailyReport,
    getMonthToDateReport,
    getPreviousMonthReport,
} from "../src/controllers/reportController.js";

function createMocks(date) {
    const req = {
        user: { userId: 1 },
        query: date === undefined ? {} : { date },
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

describe("Report Controller", () => {
    it("should return a daily report with correct statistics", async (t) => {
        const readings = [
            { reading_date: "2027-01-01", time_slot: "morning", value: 100 },
            { reading_date: "2027-01-01", time_slot: "after_breakfast", value: 140 },
            { reading_date: "2027-01-01", time_slot: "after_lunch", value: 160 },
        ];

        t.mock.method(pool, "query", async () => ({ rows: readings }));

        const { req, res } = createMocks("2027-01-01");

        await getDailyReport(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.date, "2027-01-01");
        assert.equal(res.body.highest, 160);
        assert.equal(res.body.lowest, 100);
        assert.equal(res.body.average, 133.3);
        assert.equal(res.body.count, 3);
        assert.equal(res.body.readings.length, 3);
    });

    it("should reject an invalid date", async (t) => {
        const queryMock = t.mock.method(pool, "query");

        const { req, res } = createMocks("2027-02-30");

        await getDailyReport(req, res);

        assert.equal(res.statusCode, 400);
        assert.equal(queryMock.mock.callCount(), 0);
    });

    it("should return correct month-to-date date boundaries", async (t) => {
        const queryMock = t.mock.method(
            pool,
            "query",
            async () => ({ rows: [{ value: 100 }, { value: 150 }] })
        );

        const { req, res } = createMocks("2027-01-02");

        await getMonthToDateReport(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.period_start, "2027-01-01");
        assert.equal(res.body.period_end, "2027-01-02");
        assert.equal(res.body.average, 125);

        const queryParams = queryMock.mock.calls[0].arguments[1];

        assert.deepEqual(queryParams, [1, "2027-01-01", "2027-01-02"]);
    });

    it("should calculate the complete previous month across a year boundary", async (t) => {
        const queryMock = t.mock.method(
            pool,
            "query",
            async () => ({ rows: [{ value: 110 }, { value: 150 }] })
        );

        const { req, res } = createMocks("2027-01-02");

        await getPreviousMonthReport(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.period_start, "2026-12-01");
        assert.equal(res.body.period_end, "2026-12-31");
        assert.equal(res.body.highest, 150);
        assert.equal(res.body.lowest, 110);
        assert.equal(res.body.average, 130);
        assert.equal(res.body.count, 2);

        const queryParams = queryMock.mock.calls[0].arguments[1];

        assert.deepEqual(queryParams, [1, "2026-12-01", "2027-01-01"]);
    });

    it("should return empty statistics when there are no readings", async (t) => {
        t.mock.method(pool, "query", async () => ({ rows: [] }));

        const { req, res } = createMocks("2027-01-02");

        await getDailyReport(req, res);

        assert.equal(res.statusCode, 200);
        assert.equal(res.body.highest, null);
        assert.equal(res.body.lowest, null);
        assert.equal(res.body.average, null);
        assert.equal(res.body.count, 0);
        assert.deepEqual(res.body.readings, []);
    });
});
