/**
 * Distance Utility — Unit Tests
 *
 * Validates the Haversine formula against known city-pair distances.
 */

const { calculateDistance } = require('../src/utils/distance.util');

describe('calculateDistance (Haversine)', () => {
    test('should return 0 for identical points', () => {
        const point = { latitude: 12.9716, longitude: 77.5946 };
        expect(calculateDistance(point, point)).toBe(0);
    });

    test('should calculate distance between Bangalore and Mumbai (~842 km)', () => {
        const bangalore = { latitude: 12.9716, longitude: 77.5946 };
        const mumbai = { latitude: 19.076, longitude: 72.8777 };
        const dist = calculateDistance(bangalore, mumbai);
        // Expected ~842 km (±20 km tolerance for rounding)
        expect(dist).toBeGreaterThan(820);
        expect(dist).toBeLessThan(860);
    });

    test('should calculate distance between Delhi and Bangalore (~1740 km)', () => {
        const delhi = { latitude: 28.7041, longitude: 77.1025 };
        const bangalore = { latitude: 12.9716, longitude: 77.5946 };
        const dist = calculateDistance(delhi, bangalore);
        expect(dist).toBeGreaterThan(1720);
        expect(dist).toBeLessThan(1760);
    });

    test('should calculate a short distance (within city ~10 km)', () => {
        const pointA = { latitude: 12.9716, longitude: 77.5946 };
        const pointB = { latitude: 12.9352, longitude: 77.6245 };
        const dist = calculateDistance(pointA, pointB);
        expect(dist).toBeGreaterThan(0);
        expect(dist).toBeLessThan(10);
    });

    test('should be symmetric (A→B === B→A)', () => {
        const a = { latitude: 12.9716, longitude: 77.5946 };
        const b = { latitude: 19.076, longitude: 72.8777 };
        expect(calculateDistance(a, b)).toBe(calculateDistance(b, a));
    });
});
