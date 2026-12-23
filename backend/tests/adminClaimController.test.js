const { afterEach, test } = require("node:test");
const assert = require("node:assert/strict");

const pool = require("../config/db");
const {
    getAdminClaims,
    approveClaim,
    rejectClaim
} = require("../controllers/adminClaimController");

const originalQuery = pool.query;
const originalConnect = pool.connect;

afterEach(() => {
    pool.query = originalQuery;
    pool.connect = originalConnect;
});

const createResponse = () => ({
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
});

const setupTransaction = (responses) => {
    const calls = [];
    const client = {
        async query(sql, params) {
            calls.push({ sql, params });
            if (["BEGIN", "COMMIT", "ROLLBACK"].includes(sql)) {
                return { rows: [] };
            }
            const response = responses.shift();
            if (!response) {
                return { rows: [], rowCount: 0 };
            }
            if (response instanceof Error) {
                throw response;
            }
            return response;
        },
        release() {
            calls.push({ sql: "RELEASE" });
        }
    };

    pool.connect = async () => client;
    return calls;
};

test("lists claims including their current status and review metadata", async () => {
    const claims = [
        { id: 8, status: "approved", reviewed_by: 3 },
        { id: 9, status: "rejected", reviewed_by: 4 },
        { id: 10, status: "pending", reviewed_by: null }
    ];
    pool.query = async () => ({ rows: claims });
    const response = createResponse();

    await getAdminClaims({}, response);

    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.body.claims, claims);
});

test("approves a pending claim, returns the item, rejects competitors and commits", async () => {
    const calls = setupTransaction([
        { rows: [{ id: 21, item_id: 7 }] },
        { rows: [{ id: 21, item_id: 7, status: "approved", reviewed_by: 5 }] },
        { rows: [{ id: 7 }] },
        { rows: [], rowCount: 2 }
    ]);
    const response = createResponse();

    await approveClaim(
        { params: { id: "21" }, user: { id: 5 } },
        response
    );

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.claim.status, "approved");
    assert.equal(response.body.claim.reviewed_by, 5);
    assert.equal(response.body.item.status, "returned");
    assert.equal(response.body.competingClaimsRejected, 2);
    assert.match(calls[1].sql, /FOR UPDATE OF i/);
    assert.deepEqual(calls.map(({ sql }) => sql), [
        "BEGIN",
        calls[1].sql,
        calls[2].sql,
        calls[3].sql,
        calls[4].sql,
        "COMMIT",
        "RELEASE"
    ]);
    assert.deepEqual(calls[2].params, ["approved", 5, 21]);
    assert.deepEqual(calls[4].params, [7, 5, 21]);
});

test("rejects a pending claim without changing the item", async () => {
    const calls = setupTransaction([
        { rows: [{ id: 21, item_id: 7 }] },
        { rows: [{ id: 21, item_id: 7, status: "rejected", reviewed_by: 5 }] }
    ]);
    const response = createResponse();

    await rejectClaim(
        { params: { id: "21" }, user: { id: 5 } },
        response
    );

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.claim.status, "rejected");
    assert.equal(response.body.claim.reviewed_by, 5);
    assert.equal(calls.some(({ sql }) => /UPDATE items/.test(sql)), false);
    assert.equal(calls[calls.length - 2].sql, "COMMIT");
});

test("returns conflict and rolls back when the claim is no longer pending", async () => {
    const calls = setupTransaction([
        { rows: [{ id: 21, item_id: 7 }] },
        { rows: [], rowCount: 0 }
    ]);
    const response = createResponse();

    await approveClaim(
        { params: { id: "21" }, user: { id: 5 } },
        response
    );

    assert.equal(response.statusCode, 409);
    assert.equal(calls[calls.length - 2].sql, "ROLLBACK");
});

test("rejects invalid claim IDs before opening a transaction", async () => {
    let connectCalled = false;
    pool.connect = async () => {
        connectCalled = true;
        throw new Error("should not connect");
    };
    const response = createResponse();

    await approveClaim(
        { params: { id: "0" }, user: { id: 5 } },
        response
    );

    assert.equal(response.statusCode, 400);
    assert.equal(connectCalled, false);
});
