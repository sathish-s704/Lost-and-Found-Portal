const jwt = require("jsonwebtoken");

const pool = require("../config/db");

const authenticateUser = async (req, res, next) => {
    const token = req.cookies && req.cookies.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required"
        });
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        console.error("Authentication Error: JWT_SECRET is not configured");
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

    let decodedToken;

    try {
        decodedToken = jwt.verify(token, jwtSecret);
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }

    if (typeof decodedToken !== "object" || !decodedToken.userId) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token"
        });
    }

    try {
        const result = await pool.query(
            `SELECT id, name, email, phone, role, created_at
             FROM users
             WHERE id = $1`,
            [decodedToken.userId]
        );
        const user = result.rows[0];

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token"
            });
        }

        req.user = user;
        return next();
    } catch (error) {
        console.error("Authentication Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = { authenticateUser };
