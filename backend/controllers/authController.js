const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");

const pool = require("../config/db");

const getAuthCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/"
    };
};

const registerUser = async (req, res) => {
    const errors = validationResult(req).formatWith(({ location, msg, path }) => ({
        location,
        field: path,
        message: msg
    }));

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    const { name, email, password, phone } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    try {
        const existingUser = await pool.query(
            "SELECT id FROM users WHERE LOWER(email) = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            `INSERT INTO users (name, email, password, phone, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, phone, role, created_at`,
            [name.trim(), normalizedEmail, hashedPassword, phone.trim(), "user"]
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: result.rows[0]
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        console.error("Registration Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const loginUser = async (req, res) => {
    const errors = validationResult(req).formatWith(({ location, msg, path }) => ({
        location,
        field: path,
        message: msg
    }));

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: errors.array()
        });
    }

    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
        console.error("Login Error: JWT_SECRET is not configured");
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

    try {
        const result = await pool.query(
            "SELECT id, name, email, password, role FROM users WHERE LOWER(email) = $1",
            [normalizedEmail]
        );
        const user = result.rows[0];

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { userId: user.id, email: user.email, role: user.role },
            jwtSecret,
            { expiresIn: "1h" }
        );
        res.cookie("token", token, {
            ...getAuthCookieOptions(),
            maxAge: 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getCurrentUser = (req, res) => {
    return res.status(200).json({
        success: true,
        message: "User profile retrieved successfully",
        user: req.user
    });
};

const logoutUser = (req, res) => {
    res.clearCookie("token", getAuthCookieOptions());

    return res.status(200).json({
        success: true,
        message: "Logout successful"
    });
};

module.exports = { registerUser, loginUser, logoutUser, getCurrentUser };
