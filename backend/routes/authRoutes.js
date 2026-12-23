const express = require("express");
const { body } = require("express-validator");

const {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} = require("../controllers/authController");
const { authenticateUser } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
    "/register",
    [
        body("name")
            .isString()
            .withMessage("Name must be text")
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Name is required")
            .isLength({ max: 100 })
            .withMessage("Name must be within 100 characters"),
        body("email")
            .isString()
            .withMessage("Email must be text")
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .bail()
            .isEmail()
            .withMessage("Enter a valid email"),
        body("password")
            .isString()
            .withMessage("Password must be text")
            .bail()
            .isLength({ min: 8 })
            .withMessage("Password must contain at least 8 characters"),
        body("phone")
            .isString()
            .withMessage("Phone must be text")
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Phone is required")
            .bail()
            .isMobilePhone("any")
            .withMessage("Enter a valid phone number")
    ],
    registerUser
);

router.post(
    "/login",
    [
        body("email")
            .isString()
            .withMessage("Email must be text")
            .bail()
            .trim()
            .notEmpty()
            .withMessage("Email is required")
            .bail()
            .isEmail()
            .withMessage("Enter a valid email"),
        body("password")
            .isString()
            .withMessage("Password must be text")
            .bail()
            .notEmpty()
            .withMessage("Password is required")
    ],
    loginUser
);

router.get("/me", authenticateUser, getCurrentUser);

router.post("/logout", logoutUser);

module.exports = router;
