/**
 * Warehouse Service
 *
 * Business logic for warehouse-related operations, including
 * finding the nearest warehouse to a given seller.
 */

const Seller = require('../models/seller.model');
const Warehouse = require('../models/warehouse.model');
const { calculateDistance } = require('../utils/distance.util');
const AppError = require('../errors/AppError');
const cache = require('../cache/cache');

/**
 * Find the nearest warehouse to a seller.
 *
 * @param {string} sellerId
 * @returns {Promise<{ warehouseId: string, warehouseLocation: { lat: number, long: number }, warehouseName: string, distanceKm: number }>}
 */
const findNearestWarehouse = async (sellerId) => {
    // ── Check cache ──────────────────────────────────────────
    const cacheKey = `nearest_warehouse_${sellerId}`;
    const cached = cache.get(cacheKey);
    if (cached) return cached;

    // ── Fetch seller ─────────────────────────────────────────
    const seller = await Seller.findOne({ sellerId });
    if (!seller) {
        throw new AppError(`Seller with id '${sellerId}' not found.`, 404);
    }

    // ── Fetch all warehouses ─────────────────────────────────
    const warehouses = await Warehouse.find();
    if (!warehouses.length) {
        throw new AppError('No warehouses available in the system.', 404);
    }

    // ── Find closest warehouse ───────────────────────────────
    let nearest = null;
    let minDistance = Infinity;

    for (const wh of warehouses) {
        const dist = calculateDistance(seller.location, wh.location);
        if (dist < minDistance) {
            minDistance = dist;
            nearest = wh;
        }
    }

    const result = {
        warehouseId: nearest.warehouseId,
        warehouseName: nearest.name,
        warehouseLocation: {
            lat: nearest.location.latitude,
            long: nearest.location.longitude,
        },
        distanceKm: minDistance,
    };

    // ── Cache the result ─────────────────────────────────────
    cache.set(cacheKey, result);

    return result;
};

module.exports = { findNearestWarehouse };
