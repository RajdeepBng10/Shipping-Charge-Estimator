/**
 * In-Memory Cache — Singleton
 *
 * Uses `node-cache` with a configurable TTL (default 300 s / 5 min).
 * Wraps common operations for convenience.
 */

const NodeCache = require('node-cache');

const cache = new NodeCache({
    stdTTL: 300,       // default TTL in seconds
    checkperiod: 60,   // cleanup interval
});

module.exports = cache;
