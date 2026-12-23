const express = require("express");

const { authenticateUser } = require("../middleware/authMiddleware");
const { authorizeAdmin } = require("../middleware/adminMiddleware");
const { getDashboard } = require("../controllers/adminController");

const router = express.Router();

router.use(authenticateUser, authorizeAdmin);

router.get("/dashboard", getDashboard);

module.exports = router;
