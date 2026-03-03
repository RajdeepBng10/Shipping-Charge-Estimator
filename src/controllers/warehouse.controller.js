/**
 * Warehouse Controller
 *
 * Handles HTTP requests for warehouse-related endpoints.
 */

const warehouseService = require('../services/warehouse.service');

/**
 * GET /api/v1/warehouse/nearest
 *
 * Returns the nearest warehouse to a given seller.
 * Query params: sellerId, productId
 */
const getNearestWarehouse = async (req, res, next) => {
    try {
        const { sellerId, productId } = req.query;
        const result = await warehouseService.findNearestWarehouse(sellerId, productId);

        res.json({
            success: true,
            warehouseId: result.warehouseId,
            warehouseName: result.warehouseName,
            warehouseLocation: result.warehouseLocation,
            distanceKm: result.distanceKm,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getNearestWarehouse };
