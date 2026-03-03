/**
 * Distance Utility — Haversine Formula
 *
 * Computes the great-circle distance in kilometres between two
 * geographic points specified by latitude and longitude.
 *
 * Reference: https://en.wikipedia.org/wiki/Haversine_formula
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Convert degrees to radians.
 * @param {number} deg
 * @returns {number}
 */
const toRadians = (deg) => (deg * Math.PI) / 180;

/**
 * Calculate distance between two lat/lng points using the Haversine formula.
 *
 * @param {{ latitude: number, longitude: number }} pointA
 * @param {{ latitude: number, longitude: number }} pointB
 * @returns {number} Distance in kilometres (rounded to 2 decimal places).
 */
const calculateDistance = (pointA, pointB) => {
    const lat1 = toRadians(pointA.latitude);
    const lat2 = toRadians(pointB.latitude);
    const dLat = toRadians(pointB.latitude - pointA.latitude);
    const dLng = toRadians(pointB.longitude - pointA.longitude);

    const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    const distance = EARTH_RADIUS_KM * c;
    return Math.round(distance * 100) / 100; // 2-decimal precision
};

module.exports = { calculateDistance, EARTH_RADIUS_KM };
