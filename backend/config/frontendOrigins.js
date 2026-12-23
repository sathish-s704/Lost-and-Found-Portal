const frontendOrigins = (
    process.env.FRONTEND_ORIGINS ||
    "http://localhost:3000,http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

module.exports = frontendOrigins;
