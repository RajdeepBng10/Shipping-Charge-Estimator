/**
 * Shipping Routes
 *
 * GET  /api/v1/shipping-charge
 * POST /api/v1/shipping-charge/calculate
 */

const express = require('express');
const { query, body } = require('express-validator');
const { getShippingCharge, calculateShippingCharge } = require('../controllers/shipping.controller');
const validate = require('../middleware/validate');

const router = express.Router();

// ── GET /api/v1/shipping-charge ──────────────────────────────
router.get(
    '/',
    [
        query('warehouseId')
            .notEmpty()
            .withMessage('warehouseId is required.')
            .isString()
            .withMessage('warehouseId must be a string.'),
        query('customerId')
            .notEmpty()
            .withMessage('customerId is required.')
            .isString()
            .withMessage('customerId must be a string.'),
        query('deliverySpeed')
            .notEmpty()
            .withMessage('deliverySpeed is required.')
            .isString()
            .withMessage('deliverySpeed must be a string.')
            .isIn(['standard', 'express'])
            .withMessage("deliverySpeed must be 'standard' or 'express'."),
        query('productId')
            .optional()
            .isString()
            .withMessage('productId must be a string.'),
    ],
    validate,
    getShippingCharge
);

// ── POST /api/v1/shipping-charge/calculate ───────────────────
router.post(
    '/calculate',
    [
        body('sellerId')
            .notEmpty()
            .withMessage('sellerId is required.')
            .isString()
            .withMessage('sellerId must be a string.'),
        body('customerId')
            .notEmpty()
            .withMessage('customerId is required.')
            .isString()
            .withMessage('customerId must be a string.'),
        body('deliverySpeed')
            .notEmpty()
            .withMessage('deliverySpeed is required.')
            .isString()
            .withMessage('deliverySpeed must be a string.')
            .isIn(['standard', 'express'])
            .withMessage("deliverySpeed must be 'standard' or 'express'."),
        body('productId')
            .optional()
            .isString()
            .withMessage('productId must be a string.'),
    ],
    validate,
    calculateShippingCharge
);

module.exports = router;
