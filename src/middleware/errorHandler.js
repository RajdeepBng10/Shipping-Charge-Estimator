/**
 * Global Error Handler Middleware
 *
 * Catches all errors thrown in route handlers and services,
 * returning a structured JSON response.
 */

const errorHandler = (err, _req, res, _next) => {
    // Default to 500 if statusCode is not set
    const statusCode = err.statusCode || 500;
    const isOperational = err.isOperational || false;

    // Log unexpected errors for debugging
    if (!isOperational) {
        console.error('❌ Unexpected error:', err);
    }

    res.status(statusCode).json({
        success: false,
        error: isOperational ? err.message : 'Internal Server Error',
        message: isOperational
            ? err.message
            : 'An unexpected error occurred. Please try again later.',
        ...(process.env.NODE_ENV === 'development' && !isOperational && { stack: err.stack }),
    });
};

module.exports = errorHandler;
