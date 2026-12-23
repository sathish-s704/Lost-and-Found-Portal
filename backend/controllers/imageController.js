const { matchedData } = require("express-validator");

const cloudinary = require("../config/cloudinary");
const pool = require("../config/db");

const uploadImageToCloudinary = (file, itemId) =>
    new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: `findit/items/${itemId}`,
                resource_type: "image",
                allowed_formats: ["jpg", "jpeg", "png", "webp"]
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                if (!result || !result.secure_url || !result.public_id) {
                    return reject(new Error("Cloudinary returned an incomplete upload result"));
                }

                return resolve({
                    imageUrl: result.secure_url,
                    publicId: result.public_id
                });
            }
        );

        uploadStream.end(file.buffer);
    });

const cleanupUploadedImages = async (images) => {
    for (const image of images) {
        try {
            await cloudinary.uploader.destroy(image.publicId, {
                resource_type: "image",
                invalidate: true
            });
        } catch (error) {
            console.error("Cloudinary Cleanup Error:", error.message);
        }
    }
};

const checkItemImageOwnership = async (req, res, next) => {
    const { id } = matchedData(req, { locations: ["params"] });
    let result;

    try {
        result = await pool.query(
            "SELECT id FROM items WHERE id = $1 AND reported_by = $2",
            [id, req.user.id]
        );
    } catch (error) {
        console.error("Check Item Image Ownership Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }

    if (result.rows.length === 0) {
        return res.status(404).json({
            success: false,
            message: "Item not found"
        });
    }

    return next();
};

const addItemImages = async (req, res) => {
    const { id } = matchedData(req, { locations: ["params"] });
    const uploadedImages = [];
    let client;
    let transactionStarted = false;

    const cloudinaryConfig = cloudinary.config();

    if (
        !cloudinaryConfig.cloud_name ||
        !cloudinaryConfig.api_key ||
        !cloudinaryConfig.api_secret
    ) {
        return res.status(503).json({
            success: false,
            message: "Image upload service is not configured"
        });
    }

    try {
        client = await pool.connect();
        await client.query("BEGIN");
        transactionStarted = true;

        const ownedItem = await client.query(
            "SELECT id FROM items WHERE id = $1 AND reported_by = $2 FOR UPDATE",
            [id, req.user.id]
        );

        if (ownedItem.rows.length === 0) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        const imageCount = await client.query(
            "SELECT COUNT(*)::integer AS total FROM item_images WHERE item_id = $1",
            [id]
        );

        if (imageCount.rows[0].total + req.files.length > 3) {
            await client.query("ROLLBACK");
            transactionStarted = false;
            return res.status(409).json({
                success: false,
                message: "An item can have a maximum of 3 images"
            });
        }

        for (const file of req.files) {
            uploadedImages.push(await uploadImageToCloudinary(file, id));
        }

        const savedImages = [];

        for (const image of uploadedImages) {
            const result = await client.query(
                `INSERT INTO item_images (item_id, image_url)
                 VALUES ($1, $2)
                 RETURNING id, item_id, image_url, created_at`,
                [id, image.imageUrl]
            );
            savedImages.push(result.rows[0]);
        }

        await client.query("COMMIT");
        transactionStarted = false;

        return res.status(201).json({
            success: true,
            message: "Item images uploaded successfully",
            images: savedImages
        });
    } catch (error) {
        if (client && transactionStarted) {
            try {
                await client.query("ROLLBACK");
            } catch (rollbackError) {
                console.error("Image Upload Rollback Error:", rollbackError.message);
            }
        }

        await cleanupUploadedImages(uploadedImages);
        console.error("Add Item Images Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to upload item images"
        });
    } finally {
        if (client) {
            client.release();
        }
    }
};

module.exports = { checkItemImageOwnership, addItemImages };
