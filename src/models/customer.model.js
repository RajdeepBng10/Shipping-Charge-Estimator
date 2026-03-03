/**
 * Customer Model
 *
 * Represents a Kirana store that places orders on the marketplace.
 */

const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
    {
        customerId: {
            type: String,
            required: [true, 'customerId is required'],
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Customer name is required'],
            trim: true,
        },
        phoneNumber: {
            type: String,
            required: [true, 'Phone number is required'],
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

module.exports = mongoose.model('Customer', customerSchema);
