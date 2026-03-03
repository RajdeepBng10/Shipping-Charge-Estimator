/**
 * Shipping Charge Estimator — Server Entry Point
 *
 * Connects to MongoDB, mounts middleware and routes, and starts
 * the Express server on the configured port.
 */

const dotenv = require('dotenv');
dotenv.config();

const app = require('./src/app');
const { connectDB } = require('./src/config/db');

const PORT = process.env.PORT || 3000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  });
});
