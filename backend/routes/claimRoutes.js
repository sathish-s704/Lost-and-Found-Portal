const express = require("express");
const { body, param } = require("express-validator");

const { authenticateUser } = require("../middleware/authMiddleware");
const {
    submitClaim,
    getMyClaims,
    getClaimById
} = require("../controllers/claimController");

const router = express.Router();

router.post(
    "/",
    authenticateUser,
    [
        body("item_id")
            .isInt({ min: 1 })
            .withMessage("Item ID must be a positive integer")
            .bail()
            .toInt(),
        body("proof_description")
            .isString()
            .withMessage("Proof description must be text")
            .bail()
            .trim()
            .isLength({ min: 20, max: 5000 })
            .withMessage("Proof description must be between 20 and 5000 characters")
    ],
    submitClaim
);

router.get("/my-claims", authenticateUser, getMyClaims);

router.get(
    "/:id",
    authenticateUser,
    [
        param("id")
            .isInt({ min: 1 })
            .withMessage("Claim ID must be a positive integer")
            .bail()
            .toInt()
    ],
    getClaimById
);

module.exports = router;
