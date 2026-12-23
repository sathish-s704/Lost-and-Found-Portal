const express = require("express");

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeAdmin } = require("../middleware/adminMiddleware");
const { getDashboard } = require("../controllers/adminController");
const {
    getAdminClaims,
    approveClaim,
    rejectClaim
} = require("../controllers/adminClaimController");
const { param, validationResult } = require("express-validator");

const router = express.Router();

router.use(authenticateUser, authorizeAdmin);

const validateClaimId = [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Claim ID must be a positive integer")
        .bail()
        .toInt(),
    (req, res, next) => {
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

        return next();
    }
];

router.get("/dashboard", getDashboard);
router.get("/claims", getAdminClaims);
router.patch("/claims/:id/approve", validateClaimId, approveClaim);
router.patch("/claims/:id/reject", validateClaimId, rejectClaim);

module.exports = router;
