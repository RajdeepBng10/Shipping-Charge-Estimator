/**
 * Validation Middleware
 *
 * Runs express-validator checks and returns a 400 response
 * with detailed validation errors if any checks fail.
 */

const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            error: 'Validation Error',
            message: 'One or more request parameters are invalid.',
            details: errors.array().map((e) => ({
                field: e.path,
                message: e.msg,
                value: e.value,
            })),
        });
    }
    next();
};

module.exports = validate;
