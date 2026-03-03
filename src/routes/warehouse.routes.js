/**
 * Warehouse Routes
 *
 * GET /api/v1/warehouse/nearest
 */

const express = require('express');
const { query } = require('express-validator');
const { getNearestWarehouse } = require('../controllers/warehouse.controller');
const validate = require('../middleware/validate');

const router = express.Router();

router.get(
    '/nearest',
    [
        query('sellerId')
            .notEmpty()
            .withMessage('sellerId is required.')
            .isString()
            .withMessage('sellerId must be a string.'),
        query('productId')
            .notEmpty()
            .withMessage('productId is required.')
            .isString()
            .withMessage('productId must be a string.'),
    ],
    validate,
    getNearestWarehouse
);

module.exports = router;
