/**
 * API Integration Tests
 *
 * Tests all REST endpoints using Supertest against the Express app.
 * Uses an in-memory MongoDB instance via mongodb-memory-server
 * (or falls back to a test database).
 */

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Customer = require('../src/models/customer.model');
const Seller = require('../src/models/seller.model');
const Product = require('../src/models/product.model');
const Warehouse = require('../src/models/warehouse.model');
const cache = require('../src/cache/cache');

// ── Test Data ────────────────────────────────────────────────

const testCustomer = {
    customerId: 'TEST-CUST-001',
    name: 'Test Kirana Store',
    phoneNumber: '9999999999',
    location: { latitude: 12.9716, longitude: 77.5946 }, // Bangalore
};

const testSeller = {
    sellerId: 'TEST-SELL-001',
    name: 'Test Seller',
    location: { latitude: 19.076, longitude: 72.8777 }, // Mumbai
};

const testProduct = {
    productId: 'TEST-PROD-001',
    sellerId: 'TEST-SELL-001',
    name: 'Test Product 5Kg',
    sellingPrice: 200,
    weight: 5,
    dimensions: { length: 30, breadth: 20, height: 15 },
};

const testWarehouseBlr = {
    warehouseId: 'TEST-WH-001',
    name: 'Test BLR Warehouse',
    location: { latitude: 12.99999, longitude: 77.923273 }, // Near Bangalore
};

const testWarehouseMumbai = {
    warehouseId: 'TEST-WH-002',
    name: 'Test MUMB Warehouse',
    location: { latitude: 19.07609, longitude: 72.877426 }, // Near Mumbai
};

// ── Setup / Teardown ─────────────────────────────────────────

beforeAll(async () => {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/shipping-test';
    await mongoose.connect(uri);
});

beforeEach(async () => {
    // Clear all collections
    await Promise.all([
        Customer.deleteMany({}),
        Seller.deleteMany({}),
        Product.deleteMany({}),
        Warehouse.deleteMany({}),
    ]);
    // Clear cache
    cache.flushAll();
    // Insert test data
    await Customer.create(testCustomer);
    await Seller.create(testSeller);
    await Product.create(testProduct);
    await Warehouse.create(testWarehouseBlr);
    await Warehouse.create(testWarehouseMumbai);
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});

// ── Tests ────────────────────────────────────────────────────

describe('GET /health', () => {
    test('should return health status', async () => {
        const res = await request(app).get('/health');
        expect(res.statusCode).toBe(200);
        expect(res.body.status).toBe('ok');
    });
});

describe('GET /api/v1/warehouse/nearest', () => {
    test('should return nearest warehouse for a valid seller', async () => {
        const res = await request(app)
            .get('/api/v1/warehouse/nearest')
            .query({ sellerId: 'TEST-SELL-001', productId: 'TEST-PROD-001' });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.warehouseId).toBe('TEST-WH-002'); // Mumbai warehouse is closer to Mumbai seller
        expect(res.body.warehouseLocation).toHaveProperty('lat');
        expect(res.body.warehouseLocation).toHaveProperty('long');
    });

    test('should return 400 when sellerId is missing', async () => {
        const res = await request(app)
            .get('/api/v1/warehouse/nearest')
            .query({ productId: 'TEST-PROD-001' });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
        expect(res.body.error).toBe('Validation Error');
    });

    test('should return 400 when productId is missing', async () => {
        const res = await request(app)
            .get('/api/v1/warehouse/nearest')
            .query({ sellerId: 'TEST-SELL-001' });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('should return 404 when seller does not exist', async () => {
        const res = await request(app)
            .get('/api/v1/warehouse/nearest')
            .query({ sellerId: 'NON-EXISTENT', productId: 'TEST-PROD-001' });

        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
    });
});

describe('GET /api/v1/shipping-charge', () => {
    test('should return shipping charge for standard delivery', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.shippingCharge).toBeDefined();
        expect(typeof res.body.shippingCharge).toBe('number');
        expect(res.body.shippingCharge).toBeGreaterThan(0);
    });

    test('should return shipping charge for express delivery', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'express',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.shippingCharge).toBeGreaterThan(0);
    });

    test('express charge should be higher than standard charge', async () => {
        const stdRes = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
                productId: 'TEST-PROD-001',
            });

        // Clear cache between calls to avoid getting the cached result
        cache.flushAll();

        const expRes = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'express',
                productId: 'TEST-PROD-001',
            });

        expect(expRes.body.shippingCharge).toBeGreaterThan(stdRes.body.shippingCharge);
    });

    test('should include product weight when productId is provided', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
                productId: 'TEST-PROD-001',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.details.weightKg).toBe(5);
    });

    test('should return 400 for missing warehouseId', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('should return 400 for invalid delivery speed', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'superfast',
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('should return 404 for non-existent warehouse', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'FAKE-WH',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(404);
    });

    test('should return 404 for non-existent customer', async () => {
        const res = await request(app)
            .get('/api/v1/shipping-charge')
            .query({
                warehouseId: 'TEST-WH-001',
                customerId: 'FAKE-CUST',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(404);
    });
});

describe('POST /api/v1/shipping-charge/calculate', () => {
    test('should calculate full shipping with nearest warehouse (standard)', async () => {
        const res = await request(app)
            .post('/api/v1/shipping-charge/calculate')
            .send({
                sellerId: 'TEST-SELL-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.shippingCharge).toBeDefined();
        expect(res.body.nearestWarehouse).toBeDefined();
        expect(res.body.nearestWarehouse.warehouseId).toBeDefined();
        expect(res.body.nearestWarehouse.warehouseLocation).toHaveProperty('lat');
        expect(res.body.nearestWarehouse.warehouseLocation).toHaveProperty('long');
    });

    test('should calculate full shipping with product weight (express)', async () => {
        const res = await request(app)
            .post('/api/v1/shipping-charge/calculate')
            .send({
                sellerId: 'TEST-SELL-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'express',
                productId: 'TEST-PROD-001',
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.success).toBe(true);
        expect(res.body.shippingCharge).toBeGreaterThan(0);
        expect(res.body.details.deliverySpeed).toBe('express');
    });

    test('should return 400 when sellerId is missing', async () => {
        const res = await request(app)
            .post('/api/v1/shipping-charge/calculate')
            .send({
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('should return 400 for invalid delivery speed', async () => {
        const res = await request(app)
            .post('/api/v1/shipping-charge/calculate')
            .send({
                sellerId: 'TEST-SELL-001',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'overnight',
            });

        expect(res.statusCode).toBe(400);
        expect(res.body.success).toBe(false);
    });

    test('should return 404 for non-existent seller', async () => {
        const res = await request(app)
            .post('/api/v1/shipping-charge/calculate')
            .send({
                sellerId: 'FAKE-SELL',
                customerId: 'TEST-CUST-001',
                deliverySpeed: 'standard',
            });

        expect(res.statusCode).toBe(404);
    });
});

describe('404 handler', () => {
    test('should return 404 for unknown routes', async () => {
        const res = await request(app).get('/api/v1/non-existent');
        expect(res.statusCode).toBe(404);
        expect(res.body.success).toBe(false);
    });
});
