/**
 * Product Model
 *
 * Represents a product sold by a seller, with weight and dimensions
 * used for shipping charge calculations.
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
    {
        productId: {
            type: String,
            required: [true, 'productId is required'],
            unique: true,
            trim: true,
        },
        sellerId: {
            type: String,
            required: [true, 'sellerId is required'],
            trim: true,
        },
        name: {
            type: String,
            required: [true, 'Product name is required'],
            trim: true,
        },
        sellingPrice: {
            type: Number,
            required: [true, 'Selling price is required'],
            min: [0, 'Selling price cannot be negative'],
        },
        weight: {
            type: Number,
            required: [true, 'Weight is required'],
            min: [0.01, 'Weight must be greater than 0'],
        },
        dimensions: {
            length: {
                type: Number,
                required: [true, 'Length is required'],
                min: [0.01, 'Length must be greater than 0'],
            },
            breadth: {
                type: Number,
                required: [true, 'Breadth is required'],
                min: [0.01, 'Breadth must be greater than 0'],
            },
            height: {
                type: Number,
                required: [true, 'Height is required'],
                min: [0.01, 'Height must be greater than 0'],
            },
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
