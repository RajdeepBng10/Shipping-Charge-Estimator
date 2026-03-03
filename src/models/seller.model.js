/**
 * Seller Model
 *
 * Represents a seller who lists products and drops them at warehouses.
 */

const mongoose = require('mongoose');

const sellerSchema = new mongoose.Schema(
    {
        sellerId: {
            type: String,
            required: [true, 'sellerId is required'],
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Seller name is required'],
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

module.exports = mongoose.model('Seller', sellerSchema);
