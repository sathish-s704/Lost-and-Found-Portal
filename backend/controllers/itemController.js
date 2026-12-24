const { matchedData, validationResult } = require("express-validator");

const pool = require("../config/db");

const sendValidationErrors = (req, res) => {
    const errors = validationResult(req).formatWith(({ location, msg, path }) => ({
        location,
        field: path,
        message: msg
    }));

    if (errors.isEmpty()) {
        return false;
    }

    res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array()
    });
    return true;
};

const createItem = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const { title, description, type, category, location, date_occurred } =
        matchedData(req, { locations: ["body"] });

    try {
        const result = await pool.query(
            `INSERT INTO items
                (title, description, type, category, location, date_occurred, status, reported_by)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id, title, description, type, category, location,
                       date_occurred, status, reported_by, created_at`,
            [
                title,
                description,
                type,
                category,
                location,
                date_occurred,
                "pending",
                req.user.id
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Item report created and is awaiting approval",
            item: result.rows[0]
        });
    } catch (error) {
        console.error("Create Item Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getItems = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const {
        page = 1,
        limit = 10,
        search,
        type,
        category,
        location,
        date
    } = matchedData(req, { locations: ["query"] });
    const conditions = ["items.status = 'approved'"];
    const values = [];

    if (type) {
        values.push(type);
        conditions.push(`items.type = $${values.length}`);
    }

    if (category) {
        values.push(category);
        conditions.push(`items.category = $${values.length}`);
    }

    if (location) {
        values.push(`%${location}%`);
        conditions.push(`items.location ILIKE $${values.length}`);
    }

    if (date) {
        values.push(date);
        conditions.push(`items.date_occurred = $${values.length}`);
    }

    if (search) {
        values.push(`%${search}%`);
        const searchParameter = `$${values.length}`;
        conditions.push(
            `(items.title ILIKE ${searchParameter}
              OR items.description ILIKE ${searchParameter}
              OR items.category ILIKE ${searchParameter}
              OR items.location ILIKE ${searchParameter})`
        );
    }

    const whereClause = conditions.join(" AND ");
    const offset = (page - 1) * limit;

    try {
        const countResult = await pool.query(
            `SELECT COUNT(*)::integer AS total
             FROM items
             WHERE ${whereClause}`,
            values
        );
        const result = await pool.query(
            `SELECT items.id, items.title, items.description, items.type,
                    items.category, items.location, items.date_occurred,
                    items.status, items.reported_by, items.created_at,
                    COALESCE((
                        SELECT json_agg(item_image.image_url
                                        ORDER BY item_image.created_at, item_image.id)
                        FROM item_images AS item_image
                        WHERE item_image.item_id = items.id
                    ), '[]'::json) AS images
             FROM items
             WHERE ${whereClause}
             ORDER BY items.created_at DESC NULLS LAST, items.id DESC
             LIMIT $${values.length + 1}
             OFFSET $${values.length + 2}`,
            [...values, limit, offset]
        );
        const total = countResult.rows[0].total;

        return res.status(200).json({
            success: true,
            message: "Approved item reports retrieved successfully",
            items: result.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("Get Items Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getItemById = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const { id } = matchedData(req, { locations: ["params"] });

    try {
        const result = await pool.query(
            `SELECT id, title, description, type, category, location,
                    date_occurred, status, reported_by, created_at
             FROM items
             WHERE id = $1 AND status = 'approved'`,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item retrieved successfully",
            item: result.rows[0]
        });
    } catch (error) {
        console.error("Get Item Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const updateItem = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const { id } = matchedData(req, { locations: ["params"] });
    const { title, description, type, category, location, date_occurred } =
        matchedData(req, { locations: ["body"] });

    try {
        const result = await pool.query(
            `UPDATE items
             SET title = $1,
                 description = $2,
                 type = $3,
                 category = $4,
                 location = $5,
                 date_occurred = $6,
                 status = 'pending'
             WHERE id = $7 AND reported_by = $8
             RETURNING id, title, description, type, category, location,
                       date_occurred, status, reported_by, created_at`,
            [
                title,
                description,
                type,
                category,
                location,
                date_occurred,
                id,
                req.user.id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item updated and is awaiting approval",
            item: result.rows[0]
        });
    } catch (error) {
        console.error("Update Item Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const deleteItem = async (req, res) => {
    if (sendValidationErrors(req, res)) {
        return;
    }

    const { id } = matchedData(req, { locations: ["params"] });

    try {
        const result = await pool.query(
            "DELETE FROM items WHERE id = $1 AND reported_by = $2 RETURNING id",
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Item deleted successfully"
        });
    } catch (error) {
        console.error("Delete Item Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

const getMyItems = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, title, description, type, category, location,
                    date_occurred, status, reported_by, created_at
             FROM items
             WHERE reported_by = $1
             ORDER BY created_at DESC NULLS LAST, id DESC`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            message: "Your item reports retrieved successfully",
            items: result.rows
        });
    } catch (error) {
        console.error("Get My Items Error:", error);
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    getMyItems
};
