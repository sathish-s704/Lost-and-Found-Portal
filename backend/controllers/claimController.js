const { matchedData, validationResult } = require("express-validator");

const pool = require("../config/db");

const sendValidationErrors = (req, res) => {
    const errors = validationResult(req).formatWith(({ location, msg, path }) => ({
        location,
        field: path,
        message: msg
    }));

    if (errors.isEmpty()) {
        return false;
    }

    res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array()
    });
    return true;
};

const submitClaim = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const { item_id, proof_description } =
        matchedData(req, { locations: ["body"] });
    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();
        await client.query("BEGIN");
        transactionStarted = true;

        const itemResult = await client.query(
            `SELECT id, reported_by
             FROM items
             WHERE id = $1 AND type = 'found' AND status = 'approved'
             FOR SHARE`,
            [item_id]
        );
        const item = itemResult.rows[0];

        if (!item) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return res.status(404).json({
                success: false,
                message: "Item not found or not available for claims"
            });
        }

        if (item.reported_by === req.user.id) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return res.status(403).json({
                success: false,
                message: "You cannot claim your own item"
            });
        }

        const result = await client.query(
            `INSERT INTO claims (item_id, claimed_by, proof_description)
             VALUES ($1, $2, $3)
             RETURNING id, item_id, proof_description, status, created_at`,
            [item_id, req.user.id, proof_description]
        );

        await client.query("COMMIT");
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: "Claim submitted successfully",
            claim: result.rows[0]
        });
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Claim Rollback Error:", rollbackError.message);
            }
        }

        if (
            error.code === "23505" &&
            error.constraint === "claims_item_id_claimed_by_key"
        ) {
            return res.status(409).json({
                success: false,
                message: "You have already submitted a claim for this item"
            });
        }

        console.error("Submit Claim Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    } finally {
        if (client) {
            client.release();
        }
    }
};

const getMyClaims = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT c.id, c.item_id, c.proof_description, c.status, c.created_at,
                    i.title AS item_title, i.type AS item_type,
                    i.category AS item_category, i.location AS item_location,
                    i.date_occurred
             FROM claims c
             JOIN items i ON i.id = c.item_id
             WHERE c.claimed_by = $1
             ORDER BY c.created_at DESC NULLS LAST, c.id DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            message: "Your claims retrieved successfully",
            claims: result.rows
        });
    } catch (error) {
        console.error("Get My Claims Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getClaimById = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const { id } = matchedData(req, { locations: ["params"] });

    try {
        const result = await pool.query(
            `SELECT c.id, c.item_id, c.claimed_by,
                    c.proof_description, c.status, c.created_at,
                    i.reported_by AS item_reported_by,
                    i.title AS item_title, i.type AS item_type,
                    i.category AS item_category, i.location AS item_location,
                    i.date_occurred
             FROM claims c
             JOIN items i ON i.id = c.item_id
             WHERE c.id = $1
               AND (c.claimed_by = $2 OR i.reported_by = $2 OR $3 = 'admin')`,
            [id, req.user.id, req.user.role]
        );
        const claim = result.rows[0];

        if (!claim) {
            return res.status(404).json({
                success: false,
                message: "Claim not found"
            });
        }

        const safeClaim = { ...claim };
        delete safeClaim.claimed_by;
        delete safeClaim.item_reported_by;

        return res.status(200).json({
            success: true,
            message: "Claim retrieved successfully",
            claim: safeClaim
        });
    } catch (error) {
        console.error("Get Claim Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { submitClaim, getMyClaims, getClaimById };
