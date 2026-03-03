/**
 * Shipping Service
 *
 * Business logic for computing shipping charges based on distance,
 * product weight, transport mode, and delivery speed.
 */

const Warehouse = require('../models/warehouse.model');
const Customer = require('../models/customer.model');
const Product = require('../models/product.model');
const { calculateDistance } = require('../utils/distance.util');
const { calculateShippingCharge: computeCharge, DELIVERY_SPEEDS } = require('../utils/transport.util');
const { findNearestWarehouse } = require('./warehouse.service');
const AppError = require('../errors/AppError');
const cache = require('../cache/cache');

/**
 * Validate that the delivery speed is supported.
 *
 * @param {string} deliverySpeed
 */
const validateDeliverySpeed = (deliverySpeed) => {
    if (!DELIVERY_SPEEDS.includes(deliverySpeed)) {
        throw new AppError(
            `Invalid delivery speed '${deliverySpeed}'. Supported values: ${DELIVERY_SPEEDS.join(', ')}.`,
            400
        );
    }
};

/**
 * Calculate the shipping charge between a warehouse and a customer
 * for a specific product.
 *
 * @param {string} warehouseId
 * @param {string} customerId
 * @param {string} deliverySpeed — "standard" | "express"
 * @param {string} [productId]  — Optional; if omitted, uses a default weight of 1 kg.
 * @returns {Promise<object>}
 */
const getShippingCharge = async (warehouseId, customerId, deliverySpeed, productId) => {
    validateDeliverySpeed(deliverySpeed);

    // ── Check cache ──────────────────────────────────────────
    const cacheKey = `shipping_${warehouseId}_${customerId}_${deliverySpeed}_${productId || 'default'}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // ── Fetch entities ───────────────────────────────────────
    const warehouse = await Warehouse.findOne({ warehouseId });
    if (!warehouse) {
        throw new AppError(`Warehouse with id '${warehouseId}' not found.`, 404);
    }

    const customer = await Customer.findOne({ customerId });
    if (!customer) {
        throw new AppError(`Customer with id '${customerId}' not found.`, 404);
    }

    // ── Product weight ───────────────────────────────────────
    let weight = 1; // default 1 kg
    if (productId) {
        const product = await Product.findOne({ productId });
        if (!product) {
            throw new AppError(`Product with id '${productId}' not found.`, 404);
        }
        weight = product.weight;
    }

    // ── Calculate ────────────────────────────────────────────
    const distanceKm = calculateDistance(warehouse.location, customer.location);

    if (distanceKm === 0) {
        throw new AppError(
            'Warehouse and customer are at the same location. Shipping is not applicable.',
            400
        );
    }

    const { shippingCharge, transportMode } = computeCharge(distanceKm, weight, deliverySpeed);

    const result = {
        shippingCharge,
        distanceKm,
        transportMode,
        deliverySpeed,
        weightKg: weight,
    };

    cache.set(cacheKey, result);
    return result;
};

/**
 * End-to-end: find nearest warehouse then calculate shipping charge.
 *
 * @param {string} sellerId
 * @param {string} customerId
 * @param {string} deliverySpeed
 * @param {string} [productId]
 * @returns {Promise<object>}
 */
const calculateFullShipping = async (sellerId, customerId, deliverySpeed, productId) => {
    validateDeliverySpeed(deliverySpeed);

    const nearestWarehouse = await findNearestWarehouse(sellerId);

    const shippingDetails = await getShippingCharge(
        nearestWarehouse.warehouseId,
        customerId,
        deliverySpeed,
        productId
    );

    return {
        shippingCharge: shippingDetails.shippingCharge,
        nearestWarehouse: {
            warehouseId: nearestWarehouse.warehouseId,
            warehouseName: nearestWarehouse.warehouseName,
            warehouseLocation: nearestWarehouse.warehouseLocation,
        },
        details: {
            distanceKm: shippingDetails.distanceKm,
            transportMode: shippingDetails.transportMode,
            deliverySpeed: shippingDetails.deliverySpeed,
            weightKg: shippingDetails.weightKg,
        },
    };
};

module.exports = { getShippingCharge, calculateFullShipping };
