/**
 * AppError — Custom Application Error
 *
 * Extends the built-in Error class with an HTTP status code and an
 * `isOperational` flag so the global error handler can distinguish
 * expected errors from unexpected crashes.
 */

class AppError extends Error {
    /**
     * @param {string} message  — Human-readable error description.
     * @param {number} statusCode — HTTP status code (default 500).
     */
    constructor(message, statusCode = 500) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;

        // Capture clean stack trace (excludes constructor frame).
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
