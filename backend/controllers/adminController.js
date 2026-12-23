const pool = require("../config/db");

const RECENT_RECORD_LIMIT = 5;

const getDashboard = async (req, res) => {
    try {
        const result = await pool.query(
            `WITH user_stats AS (
                SELECT COUNT(*)::integer AS total_users
                FROM users
             ),
             item_stats AS (
                SELECT COUNT(*)::integer AS total_items,
                       COUNT(*) FILTER (WHERE type = 'lost')::integer AS total_lost_items,
                       COUNT(*) FILTER (WHERE type = 'found')::integer AS total_found_items,
                       COUNT(*) FILTER (WHERE status = 'pending')::integer AS pending_items,
                       COUNT(*) FILTER (WHERE status = 'approved')::integer AS approved_items,
                       COUNT(*) FILTER (WHERE status = 'rejected')::integer AS rejected_items,
                       COUNT(*) FILTER (WHERE status = 'returned')::integer AS returned_items
                FROM items
             ),
             claim_stats AS (
                SELECT COUNT(*)::integer AS total_claims,
                       COUNT(*) FILTER (WHERE status = 'pending')::integer AS pending_claims,
                       COUNT(*) FILTER (WHERE status = 'approved')::integer AS approved_claims,
                       COUNT(*) FILTER (WHERE status = 'rejected')::integer AS rejected_claims
                FROM claims
             )
             SELECT user_stats.total_users,
                    item_stats.total_items,
                    item_stats.total_items AS total_reported_items,
                    item_stats.total_lost_items,
                    item_stats.total_found_items,
                    item_stats.pending_items,
                    item_stats.approved_items,
                    item_stats.rejected_items,
                    item_stats.returned_items,
                    claim_stats.total_claims,
                    claim_stats.pending_claims,
                    claim_stats.approved_claims,
                    claim_stats.rejected_claims,
                    COALESCE((
                        SELECT json_agg(item_row ORDER BY
                            item_row.created_at DESC NULLS LAST, item_row.id DESC)
                        FROM (
                            SELECT id, title, type, category, location, status,
                                   date_occurred, reported_by, created_at
                            FROM items
                            ORDER BY created_at DESC NULLS LAST, id DESC
                            LIMIT $1
                        ) AS item_row
                    ), '[]'::json) AS recent_item_reports,
                    COALESCE((
                        SELECT json_agg(claim_row ORDER BY
                            claim_row.created_at DESC NULLS LAST, claim_row.id DESC)
                        FROM (
                            SELECT c.id, c.item_id, c.claimed_by,
                                   c.proof_description, c.status, c.reviewed_by,
                                   c.created_at, i.title AS item_title,
                                   claimant.name AS claimant_name,
                                   reviewer.name AS reviewer_name
                            FROM claims c
                            JOIN items i ON i.id = c.item_id
                            JOIN users claimant ON claimant.id = c.claimed_by
                            LEFT JOIN users reviewer ON reviewer.id = c.reviewed_by
                            ORDER BY c.created_at DESC NULLS LAST, c.id DESC
                            LIMIT $1
                        ) AS claim_row
                    ), '[]'::json) AS recent_claims,
                    COALESCE((
                        SELECT json_agg(user_row ORDER BY
                            user_row.created_at DESC NULLS LAST, user_row.id DESC)
                        FROM (
                            SELECT id, name, email, role, created_at
                            FROM users
                            ORDER BY created_at DESC NULLS LAST, id DESC
                            LIMIT $1
                        ) AS user_row
                    ), '[]'::json) AS recent_users
             FROM user_stats
             CROSS JOIN item_stats
             CROSS JOIN claim_stats`,
            [RECENT_RECORD_LIMIT]
        );
        const {
            recent_item_reports,
            recent_claims,
            recent_users,
            ...dashboard
        } = result.rows[0];

        return res.status(200).json({
            success: true,
            message: "Admin dashboard retrieved successfully",
            dashboard,
            recent: {
                item_reports: recent_item_reports,
                claims: recent_claims,
                users: recent_users
            }
        });
    } catch (error) {
        console.error("Get Admin Dashboard Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { getDashboard };
