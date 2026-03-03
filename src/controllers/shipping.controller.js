/**
 * Shipping Controller
 *
 * Handles HTTP requests for shipping-charge endpoints.
 */

const shippingService = require('../services/shipping.service');

/**
 * GET /api/v1/shipping-charge
 *
 * Calculate shipping charge between a warehouse and a customer.
 * Query params: warehouseId, customerId, deliverySpeed, productId (optional)
 */
const getShippingCharge = async (req, res, next) => {
    try {
        const { warehouseId, customerId, deliverySpeed, productId } = req.query;
        const result = await shippingService.getShippingCharge(
            warehouseId,
            customerId,
            deliverySpeed,
            productId
        );

        res.json({
            success: true,
            shippingCharge: result.shippingCharge,
            details: {
                distanceKm: result.distanceKm,
                transportMode: result.transportMode,
                deliverySpeed: result.deliverySpeed,
                weightKg: result.weightKg,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * POST /api/v1/shipping-charge/calculate
 *
 * End-to-end: find nearest warehouse + calculate shipping charge.
 * Body: { sellerId, customerId, deliverySpeed, productId (optional) }
 */
const calculateShippingCharge = async (req, res, next) => {
    try {
        const { sellerId, customerId, deliverySpeed, productId } = req.body;
        const result = await shippingService.calculateFullShipping(
            sellerId,
            customerId,
            deliverySpeed,
            productId
        );

        res.json({
            success: true,
            shippingCharge: result.shippingCharge,
            nearestWarehouse: result.nearestWarehouse,
            details: result.details,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getShippingCharge, calculateShippingCharge };
