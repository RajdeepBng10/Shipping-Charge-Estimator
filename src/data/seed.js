/**
 * Seed Script
 *
 * Populates the database with sample customers, sellers, products,
 * and warehouses for development and testing.
 *
 * Usage: npm run seed
 */

const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const Customer = require('../models/customer.model');
const Seller = require('../models/seller.model');
const Product = require('../models/product.model');
const Warehouse = require('../models/warehouse.model');

// ── Sample Data ──────────────────────────────────────────────

const customers = [
    {
        customerId: 'CUST-001',
        name: 'Shree Kirana Store',
        phoneNumber: '9847123456',
        location: { latitude: 11.232, longitude: 23.445495 },
    },
    {
        customerId: 'CUST-002',
        name: 'Andheri Mini Mart',
        phoneNumber: '9101234567',
        location: { latitude: 17.232, longitude: 33.445495 },
    },
    {
        customerId: 'CUST-003',
        name: 'Rajesh General Store',
        phoneNumber: '9876543210',
        location: { latitude: 12.9716, longitude: 77.5946 },  // Bangalore
    },
    {
        customerId: 'CUST-004',
        name: 'Guru Nanak Provisions',
        phoneNumber: '9912345678',
        location: { latitude: 28.7041, longitude: 77.1025 },  // Delhi
    },
];

const sellers = [
    {
        sellerId: 'SELL-001',
        name: 'Maggie Distributors Pvt Ltd',
        location: { latitude: 12.9352, longitude: 77.6245 },   // Near Bangalore
    },
    {
        sellerId: 'SELL-002',
        name: 'Rice & Grain Wholesalers',
        location: { latitude: 19.076, longitude: 72.8777 },    // Mumbai
    },
    {
        sellerId: 'SELL-003',
        name: 'Sweet Sugar Supplies',
        location: { latitude: 28.6139, longitude: 77.209 },    // Delhi
    },
];

const products = [
    {
        productId: 'PROD-001',
        sellerId: 'SELL-001',
        name: 'Maggie 500g Packet',
        sellingPrice: 10,
        weight: 0.5,
        dimensions: { length: 10, breadth: 10, height: 10 },
    },
    {
        productId: 'PROD-002',
        sellerId: 'SELL-002',
        name: 'Rice Bag 10Kg',
        sellingPrice: 500,
        weight: 10,
        dimensions: { length: 100, breadth: 80, height: 50 },
    },
    {
        productId: 'PROD-003',
        sellerId: 'SELL-003',
        name: 'Sugar Bag 25Kg',
        sellingPrice: 700,
        weight: 25,
        dimensions: { length: 100, breadth: 90, height: 60 },
    },
    {
        productId: 'PROD-004',
        sellerId: 'SELL-001',
        name: 'Sunflower Oil 5L',
        sellingPrice: 450,
        weight: 5,
        dimensions: { length: 30, breadth: 15, height: 30 },
    },
    {
        productId: 'PROD-005',
        sellerId: 'SELL-002',
        name: 'Wheat Flour 5Kg',
        sellingPrice: 250,
        weight: 5,
        dimensions: { length: 40, breadth: 30, height: 15 },
    },
];

const warehouses = [
    {
        warehouseId: 'WH-001',
        name: 'BLR_Warehouse',
        location: { latitude: 12.99999, longitude: 77.923273 },
    },
    {
        warehouseId: 'WH-002',
        name: 'MUMB_Warehouse',
        location: { latitude: 19.07609, longitude: 72.877426 },
    },
    {
        warehouseId: 'WH-003',
        name: 'DEL_Warehouse',
        location: { latitude: 28.7041, longitude: 77.1025 },
    },
];

// ── Seed Function ────────────────────────────────────────────

const seed = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/shipping-charge-estimator';
        await mongoose.connect(uri);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Promise.all([
            Customer.deleteMany({}),
            Seller.deleteMany({}),
            Product.deleteMany({}),
            Warehouse.deleteMany({}),
        ]);
        console.log('🗑️  Cleared existing data');

        // Insert seed data
        await Customer.insertMany(customers);
        console.log(`📦 Inserted ${customers.length} customers`);

        await Seller.insertMany(sellers);
        console.log(`📦 Inserted ${sellers.length} sellers`);

        await Product.insertMany(products);
        console.log(`📦 Inserted ${products.length} products`);

        await Warehouse.insertMany(warehouses);
        console.log(`📦 Inserted ${warehouses.length} warehouses`);

        console.log('\n✅ Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed failed:', error.message);
        process.exit(1);
    }
};

seed();
