
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import authMiddleware from "../src/middleware/authMiddleware.js";

process.env.JWT_SECRET = "test_secret_for_sweety";

function createMocks(authorization) {
    const req = {
        headers: authorization ? { authorization } : {},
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

    let nextCalled = false;

    const next = () => {
        nextCalled = true;
    };

    return { req, res, next, getNextCalled: () => nextCalled };
}

describe("Authentication Middleware", () => {
    it("should reject requests without a token", () => {
        const { req, res, next, getNextCalled } = createMocks();

        authMiddleware(req, res, next);

        assert.equal(res.statusCode, 401);
        assert.equal(
            res.body.message,
            "Authentication token is required"
        );
        assert.equal(getNextCalled(), false);
    });

    it("should reject an invalid token", () => {
        const { req, res, next, getNextCalled } =
            createMocks("Bearer invalid-token");

        authMiddleware(req, res, next);

        assert.equal(res.statusCode, 401);
        assert.equal(
            res.body.message,
            "Invalid or expired authentication token"
        );
        assert.equal(getNextCalled(), false);
    });

    it("should reject an expired token", () => {
        const token = jwt.sign(
            { userId: 1 },
            process.env.JWT_SECRET,
            { expiresIn: -1 }
        );

        const { req, res, next, getNextCalled } =
            createMocks(`Bearer ${token}`);

        authMiddleware(req, res, next);

        assert.equal(res.statusCode, 401);
        assert.equal(getNextCalled(), false);
    });

    it("should allow a valid token and attach the user ID", () => {
        const token = jwt.sign(
            { userId: 42 },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        const { req, res, next, getNextCalled } =
            createMocks(`Bearer ${token}`);

        authMiddleware(req, res, next);

        assert.equal(getNextCalled(), true);
        assert.deepEqual(req.user, { userId: 42 });
        assert.equal(res.statusCode, null);
    });
});
