/**
 * Transport Utility — Unit Tests
 *
 * Tests transport mode selection and shipping charge calculations.
 */

const {
    getTransportMode,
    calculateShippingCharge,
    STANDARD_COURIER_CHARGE,
    EXPRESS_PER_KG_CHARGE,
} = require('../src/utils/transport.util');

describe('getTransportMode', () => {
    test('should return Aeroplane for distance >= 500 km', () => {
        const mode = getTransportMode(500);
        expect(mode.name).toBe('Aeroplane');
        expect(mode.ratePerKmPerKg).toBe(1);
    });

    test('should return Aeroplane for distance 1000 km', () => {
        const mode = getTransportMode(1000);
        expect(mode.name).toBe('Aeroplane');
    });

    test('should return Truck for distance >= 100 km and < 500 km', () => {
        const mode = getTransportMode(200);
        expect(mode.name).toBe('Truck');
        expect(mode.ratePerKmPerKg).toBe(2);
    });

    test('should return Truck for distance exactly 100 km', () => {
        const mode = getTransportMode(100);
        expect(mode.name).toBe('Truck');
    });

    test('should return Mini Van for distance < 100 km', () => {
        const mode = getTransportMode(50);
        expect(mode.name).toBe('Mini Van');
        expect(mode.ratePerKmPerKg).toBe(3);
    });

    test('should return Mini Van for distance 0 km', () => {
        const mode = getTransportMode(0);
        expect(mode.name).toBe('Mini Van');
    });

    // Edge case: exactly at boundary
    test('should return Truck for distance exactly 499 km', () => {
        const mode = getTransportMode(499);
        expect(mode.name).toBe('Truck');
    });

    test('should return Mini Van for distance 99.99 km', () => {
        const mode = getTransportMode(99.99);
        expect(mode.name).toBe('Mini Van');
    });
});

describe('calculateShippingCharge', () => {
    test('standard delivery — Aeroplane (600 km, 2 kg)', () => {
        // base = 1 * 600 * 2 = 1200
        // total = 10 + 1200 = 1210
        const result = calculateShippingCharge(600, 2, 'standard');
        expect(result.shippingCharge).toBe(1210);
        expect(result.transportMode).toBe('Aeroplane');
    });

    test('express delivery — Aeroplane (600 km, 2 kg)', () => {
        // base = 1 * 600 * 2 = 1200
        // total = 10 + 1200 + (1.2 * 2) = 1212.4
        const result = calculateShippingCharge(600, 2, 'express');
        expect(result.shippingCharge).toBe(1212.4);
        expect(result.transportMode).toBe('Aeroplane');
    });

    test('standard delivery — Truck (200 km, 5 kg)', () => {
        // base = 2 * 200 * 5 = 2000
        // total = 10 + 2000 = 2010
        const result = calculateShippingCharge(200, 5, 'standard');
        expect(result.shippingCharge).toBe(2010);
        expect(result.transportMode).toBe('Truck');
    });

    test('express delivery — Mini Van (50 km, 10 kg)', () => {
        // base = 3 * 50 * 10 = 1500
        // total = 10 + 1500 + (1.2 * 10) = 1522
        const result = calculateShippingCharge(50, 10, 'express');
        expect(result.shippingCharge).toBe(1522);
        expect(result.transportMode).toBe('Mini Van');
    });

    test('standard delivery with small weight (0.5 kg)', () => {
        // Truck: base = 2 * 300 * 0.5 = 300
        // total = 10 + 300 = 310
        const result = calculateShippingCharge(300, 0.5, 'standard');
        expect(result.shippingCharge).toBe(310);
        expect(result.transportMode).toBe('Truck');
    });

    test('standard courier charge constant is 10', () => {
        expect(STANDARD_COURIER_CHARGE).toBe(10);
    });

    test('express per-kg surcharge constant is 1.2', () => {
        expect(EXPRESS_PER_KG_CHARGE).toBe(1.2);
    });
});
