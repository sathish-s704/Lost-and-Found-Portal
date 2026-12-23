const pool = require("../config/db");

const authorizeAdmin = async (req, res, next) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    try {
        const result = await pool.query(
            "SELECT role FROM users WHERE id = $1",
            [req.user.id]
        );
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Admin access required"
            });
        }

        return next();
    } catch (error) {
        console.error("Admin Authorization Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { authorizeAdmin };
