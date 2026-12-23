const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");

const pool = require("../config/db");
const { authorizeAdmin } = require("../middleware/adminMiddleware");
const { getDashboard } = require("../controllers/adminController");

const originalQuery = pool.query;

afterEach(() => {
    pool.query = originalQuery;
});

const createResponse = () => {
    const response = {
        statusCode: undefined,
        body: undefined,
        status(statusCode) {
            this.statusCode = statusCode;
            return this;
        },
        json(body) {
            this.body = body;
            return this;
        }
    };

    return response;
};

test("requires an authenticated user before querying PostgreSQL", async () => {
    let queryCalled = false;
    pool.query = async () => {
        queryCalled = true;
        return { rows: [] };
    };
    const response = createResponse();

    await authorizeAdmin({}, response, () => {
        assert.fail("next should not be called");
    });

    assert.equal(response.statusCode, 401);
    assert.equal(queryCalled, false);
});

test("allows a user whose current PostgreSQL role is admin", async () => {
    let queryArguments;
    pool.query = async (...args) => {
        queryArguments = args;
        return { rows: [{ role: "admin" }] };
    };
    const response = createResponse();
    let nextCalled = false;

    await authorizeAdmin({ user: { id: 42, role: "user" } }, response, () => {
        nextCalled = true;
    });

    assert.deepEqual(queryArguments, [
        "SELECT role FROM users WHERE id = $1",
        [42]
    ]);
    assert.equal(nextCalled, true);
    assert.equal(response.statusCode, undefined);
});

test("rejects a user whose current PostgreSQL role is not admin", async () => {
    pool.query = async () => ({ rows: [{ role: "user" }] });
    const response = createResponse();

    await authorizeAdmin({ user: { id: 42, role: "admin" } }, response, () => {
        assert.fail("next should not be called");
    });

    assert.equal(response.statusCode, 403);
    assert.equal(response.body.message, "Admin access required");
});

test("rejects an authenticated identity no longer present in PostgreSQL", async () => {
    pool.query = async () => ({ rows: [] });
    const response = createResponse();

    await authorizeAdmin({ user: { id: 42 } }, response, () => {
        assert.fail("next should not be called");
    });

    assert.equal(response.statusCode, 401);
});

test("returns dashboard counts from PostgreSQL", async () => {
    const dashboard = {
        total_users: 3,
        total_items: 7,
        pending_items: 2,
        total_claims: 4,
        pending_claims: 1
    };
    pool.query = async () => ({ rows: [dashboard] });
    const response = createResponse();

    await getDashboard({}, response);

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.dashboard, dashboard);
});

test("returns an error when dashboard data cannot be retrieved", async () => {
    const originalError = console.error;
    console.error = () => {};
    pool.query = async () => {
        throw new Error("database unavailable");
    };
    const response = createResponse();

    try {
        await getDashboard({}, response);
    } finally {
        console.error = originalError;
    }

    assert.equal(response.statusCode, 500);
    assert.equal(response.body.message, "Internal server error");
});
