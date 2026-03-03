/**
 * Warehouse Model
 *
 * Represents a warehouse where sellers drop products for onward
 * delivery to customers.
 */

const mongoose = require('mongoose');

const warehouseSchema = new mongoose.Schema(
    {
        warehouseId: {
            type: String,
            required: [true, 'warehouseId is required'],
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Warehouse name is required'],
            trim: true,
        },
        location: {
            latitude: {
                type: Number,
                required: [true, 'Latitude is required'],
                min: -90,
                max: 90,
            },
            longitude: {
                type: Number,
                required: [true, 'Longitude is required'],
                min: -180,
                max: 180,
            },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Warehouse', warehouseSchema);
