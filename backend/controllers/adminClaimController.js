const pool = require("../config/db");

const getAdminClaims = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT c.id, c.item_id, c.claimed_by, c.proof_description,
                    c.status, c.reviewed_by, c.created_at,
                    i.title AS item_title, i.type AS item_type,
                    i.category AS item_category, i.location AS item_location,
                    i.date_occurred,
                    claimant.name AS claimant_name,
                    reviewer.name AS reviewer_name
             FROM claims c
             JOIN items i ON i.id = c.item_id
             JOIN users claimant ON claimant.id = c.claimed_by
             LEFT JOIN users reviewer ON reviewer.id = c.reviewed_by
             ORDER BY c.created_at DESC NULLS LAST, c.id DESC`
        );

        return res.status(200).json({
            success: true,
            message: "Claims retrieved successfully",
            claims: result.rows
        });
    } catch (error) {
        console.error("Get Admin Claims Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const reviewClaim = async (req, res, decision) => {
    const claimId = Number(req.params.id);
    if (!Number.isSafeInteger(claimId) || claimId < 1) {
        return res.status(400).json({
            success: false,
            message: "Claim ID must be a positive integer"
        });
    }

    let client;
    let transactionStarted = false;

    try {
        client = await pool.connect();
        await client.query("BEGIN");
        transactionStarted = true;

        const claimResult = await client.query(
            `SELECT c.id, c.item_id
             FROM claims c
             JOIN items i ON i.id = c.item_id
             WHERE c.id = $1
             FOR UPDATE OF i`,
            [claimId]
        );
        const claim = claimResult.rows[0];

        if (!claim) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return res.status(404).json({
                success: false,
                message: "Claim not found"
            });
        }

        const status = decision === "approve" ? "approved" : "rejected";
        const updateResult = await client.query(
            `UPDATE claims
             SET status = $1, reviewed_by = $2
             WHERE id = $3 AND status = 'pending'
             RETURNING id, item_id, claimed_by, status, reviewed_by, created_at`,
            [status, req.user.id, claimId]
        );
        const updatedClaim = updateResult.rows[0];

        if (!updatedClaim) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return res.status(409).json({
                success: false,
                message: "Only pending claims can be reviewed"
            });
        }

        let competingClaimsRejected = 0;
        if (decision === "approve") {
            const itemResult = await client.query(
                `UPDATE items
                 SET status = 'returned'
                 WHERE id = $1
                 RETURNING id`,
                [claim.item_id]
            );

            if (!itemResult.rows[0]) {
                await client.query("ROLLBACK");
                transactionStarted = false;
                return res.status(404).json({
                    success: false,
                    message: "Claim item not found"
                });
            }

            const competingClaimsResult = await client.query(
                `UPDATE claims
                 SET status = 'rejected', reviewed_by = $2
                 WHERE item_id = $1
                   AND id <> $3
                   AND status = 'pending'`,
                [claim.item_id, req.user.id, claimId]
            );
            competingClaimsRejected = competingClaimsResult.rowCount;
        }

        await client.query("COMMIT");
        transactionStarted = false;

        return res.status(200).json({
            success: true,
            message: `Claim ${status} successfully`,
            claim: updatedClaim,
            ...(decision === "approve" ? {
                item: { id: claim.item_id, status: "returned" },
                competingClaimsRejected
            } : {})
        });
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Admin Claim Rollback Error:", rollbackError);
            }
        }

        console.error(`Admin Claim ${decision} Error:`, error);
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

const approveClaim = (req, res) => reviewClaim(req, res, "approve");
const rejectClaim = (req, res) => reviewClaim(req, res, "reject");

module.exports = { getAdminClaims, approveClaim, rejectClaim };
