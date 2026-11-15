"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Global error-handling middleware.
 * Must be registered AFTER all routes (app.use(errorHandler)).
 */
const errorHandler = (err, _req, res, _next) => {
    console.error(`[Error] ${err.message}`);
    res.status(500).json({
        success: false,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};
exports.default = errorHandler;
