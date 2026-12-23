const multer = require("multer");

const allowedMimeTypes = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp"
]);

class UnsupportedImageError extends Error {}

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 3,
        fields: 0,
        parts: 3
    },
    fileFilter: (req, file, callback) => {
        if (!allowedMimeTypes.has(file.mimetype)) {
            return callback(new UnsupportedImageError());
        }

        return callback(null, true);
    }
});

const hasValidImageSignature = (file) => {
    const { buffer, mimetype } = file;

    if (mimetype === "image/jpeg" || mimetype === "image/jpg") {
        return buffer.length >= 3 &&
            buffer[0] === 0xff &&
            buffer[1] === 0xd8 &&
            buffer[2] === 0xff;
    }

    if (mimetype === "image/png") {
        return buffer.length >= 8 &&
            buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    }

    if (mimetype === "image/webp") {
        return buffer.length >= 12 &&
            buffer.toString("ascii", 0, 4) === "RIFF" &&
            buffer.toString("ascii", 8, 12) === "WEBP";
    }

    return false;
};

const uploadItemImages = (req, res, next) => {
    upload.array("images", 3)(req, res, (error) => {
        if (error instanceof multer.MulterError) {
            const isFileTooLarge = error.code === "LIMIT_FILE_SIZE";

            return res.status(isFileTooLarge ? 413 : 400).json({
                success: false,
                message: isFileTooLarge
                    ? "Each image must be 5 MB or smaller"
                    : "Upload no more than 3 images using the images field"
            });
        }

        if (error instanceof UnsupportedImageError) {
            return res.status(415).json({
                success: false,
                message: "Only JPEG, JPG, PNG, and WEBP images are allowed"
            });
        }

        if (error) {
            console.error("Image Upload Parsing Error:", error);
            return res.status(400).json({
                success: false,
                message: "Unable to process uploaded images"
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Upload at least one image in the images field"
            });
        }

        if (req.files.some((file) => !hasValidImageSignature(file))) {
            return res.status(415).json({
                success: false,
                message: "Image contents do not match an allowed image format"
            });
        }

        return next();
    });
};

module.exports = { uploadItemImages };
