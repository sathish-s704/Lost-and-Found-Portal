const pool = require("../config/db");

const getDashboard = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                (SELECT COUNT(*)::integer FROM users) AS total_users,
                (SELECT COUNT(*)::integer FROM items) AS total_items,
                (SELECT COUNT(*)::integer FROM items WHERE status = 'pending') AS pending_items,
                (SELECT COUNT(*)::integer FROM claims) AS total_claims,
                (SELECT COUNT(*)::integer FROM claims WHERE status = 'pending') AS pending_claims`
        );

        return res.status(200).json({
            success: true,
            message: "Admin dashboard retrieved successfully",
            dashboard: result.rows[0]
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
