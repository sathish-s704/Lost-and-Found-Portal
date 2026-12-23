const frontendOrigins = require("../config/frontendOrigins");

const allowedOrigins = new Set(frontendOrigins);

const sendOriginRejected = (res) => res.status(403).json({
    success: false,
    message: "Request origin is not allowed"
});

const verifyRequestOrigin = (req, res, next) => {
    const origin = req.get("origin");

    if (origin !== undefined) {
        return allowedOrigins.has(origin)
            ? next()
            : sendOriginRejected(res);
    }

    const referer = req.get("referer");
    if (referer === undefined) {
        return sendOriginRejected(res);
    }

    let refererOrigin;
    try {
        refererOrigin = new URL(referer).origin;
    } catch (error) {
        return sendOriginRejected(res);
    }

    return allowedOrigins.has(refererOrigin)
        ? next()
        : sendOriginRejected(res);
};

module.exports = { verifyRequestOrigin };
