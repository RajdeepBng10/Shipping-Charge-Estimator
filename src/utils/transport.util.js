/**
 * Transport Mode Utility — Strategy Pattern
 *
 * Selects the appropriate transport mode and per-km-per-kg rate
 * based on the distance between warehouse and customer.
 *
 * ┌─────────────────────────┬────────────┬──────────────────┐
 * │ Distance                │ Mode       │ Rate (₹/km/kg)   │
 * ├─────────────────────────┼────────────┼──────────────────┤
 * │ ≥ 500 km                │ Aeroplane  │ 1                │
 * │ ≥ 100 km and < 500 km   │ Truck      │ 2                │
 * │ < 100 km                │ Mini Van   │ 3                │
 * └─────────────────────────┴────────────┴──────────────────┘
 */

/**
 * Transport mode definitions (ordered from longest to shortest range).
 * Each entry acts as a strategy with its own rate and eligibility check.
 */
const TRANSPORT_MODES = [
    {
        name: 'Aeroplane',
        minDistance: 500,
        ratePerKmPerKg: 1,
    },
    {
        name: 'Truck',
        minDistance: 100,
        ratePerKmPerKg: 2,
    },
    {
        name: 'Mini Van',
        minDistance: 0,
        ratePerKmPerKg: 3,
    },
];

/**
 * Determine the transport mode for a given distance.
 *
 * @param {number} distanceKm — Distance in kilometres.
 * @returns {{ name: string, ratePerKmPerKg: number }}
 */
const getTransportMode = (distanceKm) => {
    for (const mode of TRANSPORT_MODES) {
        if (distanceKm >= mode.minDistance) {
            return { name: mode.name, ratePerKmPerKg: mode.ratePerKmPerKg };
        }
    }
    // Fallback (should never happen since last mode has minDistance = 0)
    return TRANSPORT_MODES[TRANSPORT_MODES.length - 1];
};

/** Standard courier flat charge (₹). */
const STANDARD_COURIER_CHARGE = 10;

/** Express delivery per-kg surcharge (₹). */
const EXPRESS_PER_KG_CHARGE = 1.2;

/** Allowed delivery speed values. */
const DELIVERY_SPEEDS = ['standard', 'express'];

/**
 * Calculate the total shipping charge.
 *
 * @param {number} distanceKm — Distance warehouse → customer.
 * @param {number} weightKg   — Product weight in kg.
 * @param {string} deliverySpeed — "standard" | "express".
 * @returns {{ shippingCharge: number, transportMode: string }}
 */
const calculateShippingCharge = (distanceKm, weightKg, deliverySpeed) => {
    const { name: transportMode, ratePerKmPerKg } = getTransportMode(distanceKm);

    const baseCharge = ratePerKmPerKg * distanceKm * weightKg;
    let shippingCharge = STANDARD_COURIER_CHARGE + baseCharge;

    if (deliverySpeed === 'express') {
        shippingCharge += EXPRESS_PER_KG_CHARGE * weightKg;
    }

    return {
        shippingCharge: Math.round(shippingCharge * 100) / 100,
        transportMode,
    };
};

module.exports = {
    TRANSPORT_MODES,
    getTransportMode,
    calculateShippingCharge,
    STANDARD_COURIER_CHARGE,
    EXPRESS_PER_KG_CHARGE,
    DELIVERY_SPEEDS,
};
