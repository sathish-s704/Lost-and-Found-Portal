const express = require("express");
const { body, param, query, validationResult } = require("express-validator");

const { authenticateUser } = require("../middleware/authMiddleware");
const { verifyRequestOrigin } = require("../middleware/csrfMiddleware");
const { uploadItemImages } = require("../middleware/uploadMiddleware");
const {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    getMyItems
} = require("../controllers/itemController");
const {
    checkItemImageOwnership,
    addItemImages
} = require("../controllers/imageController");

const router = express.Router();

const validateItemFields = () => [
    body("title")
        .isString()
        .withMessage("Title must be text")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Title is required")
        .isLength({ max: 150 })
        .withMessage("Title must be within 150 characters"),
    body("description")
        .isString()
        .withMessage("Description must be text")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Description is required"),
    body("type")
        .isString()
        .withMessage("Type must be text")
        .bail()
        .trim()
        .isIn(["lost", "found"])
        .withMessage("Type must be either lost or found"),
    body("category")
        .isString()
        .withMessage("Category must be text")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Category is required")
        .isLength({ max: 100 })
        .withMessage("Category must be within 100 characters"),
    body("location")
        .isString()
        .withMessage("Location must be text")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Location is required")
        .isLength({ max: 255 })
        .withMessage("Location must be within 255 characters"),
    body("date_occurred")
        .isString()
        .withMessage("Date occurred must be text")
        .bail()
        .trim()
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage("Date occurred must use YYYY-MM-DD format")
        .bail()
        .isISO8601({ strict: true })
        .withMessage("Date occurred must be a valid date")
];

const validateItemId = () => [
    param("id")
        .isInt({ min: 1 })
        .withMessage("Item ID must be a positive integer")
        .bail()
        .toInt()
];

const stopOnValidationErrors = (req, res, next) => {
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
};

router.post("/", authenticateUser, validateItemFields(), createItem);

router.get(
    "/",
    [
        query("page")
            .optional()
            .isInt({ min: 1 })
            .withMessage("Page must be a positive integer")
            .bail()
            .toInt(),
        query("limit")
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage("Limit must be between 1 and 100")
            .bail()
            .toInt(),
        query("search")
            .optional({ values: "falsy" })
            .isString()
            .withMessage("Search must be text")
            .bail()
            .trim()
            .isLength({ max: 100 })
            .withMessage("Search must be within 100 characters"),
        query("type")
            .optional({ values: "falsy" })
            .isIn(["lost", "found"])
            .withMessage("Type must be either lost or found"),
        query("category")
            .optional({ values: "falsy" })
            .isString()
            .withMessage("Category must be text")
            .bail()
            .trim()
            .isLength({ max: 100 })
            .withMessage("Category must be within 100 characters"),
        query("location")
            .optional({ values: "falsy" })
            .isString()
            .withMessage("Location must be text")
            .bail()
            .trim()
            .isLength({ max: 255 })
            .withMessage("Location must be within 255 characters"),
        query("date")
            .optional({ values: "falsy" })
            .isString()
            .withMessage("Date must be text")
            .bail()
            .trim()
            .matches(/^\d{4}-\d{2}-\d{2}$/)
            .withMessage("Date must use YYYY-MM-DD format")
            .bail()
            .isISO8601({ strict: true })
            .withMessage("Date must be a valid calendar date")
    ],
    getItems
);

router.get("/my-items", authenticateUser, getMyItems);

router.post(
    "/:id/images",
    verifyRequestOrigin,
    authenticateUser,
    validateItemId(),
    stopOnValidationErrors,
    checkItemImageOwnership,
    uploadItemImages,
    addItemImages
);

router.get("/:id", validateItemId(), getItemById);
router.put("/:id", authenticateUser, validateItemId(), validateItemFields(), updateItem);
router.delete("/:id", authenticateUser, validateItemId(), deleteItem);

module.exports = router;
