/**
 * Express Application Setup
 *
 * Configures middleware, mounts API routes, and attaches the
 * global error handler.
 */

const express = require('express');
const cors = require('cors');
const warehouseRoutes = require('./routes/warehouse.routes');
const shippingRoutes = require('./routes/shipping.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health Check ─────────────────────────────────────────────
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── API Routes ───────────────────────────────────────────────
app.use('/api/v1/warehouse', warehouseRoutes);
app.use('/api/v1/shipping-charge', shippingRoutes);

// ── 404 Handler ──────────────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        error: 'Not Found',
        message: 'The requested resource does not exist.',
    });
});

// ── Global Error Handler ─────────────────────────────────────
app.use(errorHandler);

module.exports = app;
