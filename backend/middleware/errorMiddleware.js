const multer = require('multer');

/**
 * Centralized Express error-handling middleware.
 * Logs full details server-side and returns consistent, safe JSON responses.
 */
const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const isProd = process.env.NODE_ENV === 'production';

    if (err instanceof multer.MulterError) {
        const message =
            err.code === 'LIMIT_FILE_SIZE'
                ? 'File size exceeds the 5MB limit'
                : 'File upload error';
        return res.status(400).json({ message });
    }

    if (err.message === 'Only PDF and DOCX files are allowed') {
        return res.status(400).json({ message: err.message });
    }

    if (err.type === 'entity.too.large' || err.status === 413) {
        return res.status(413).json({ message: 'Request payload exceeds the 1MB limit' });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid resource ID format' });
    }

    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ message: messages.join(', ') });
    }

    const statusCode = err.statusCode || err.status || 500;

    console.error(`[Server Error] ${req.method} ${req.originalUrl} -> ${statusCode}:`, err.message);
    if (!isProd && err.stack) {
        console.error(err.stack);
    }

    const safeMessage =
        statusCode >= 500 && isProd
            ? 'Internal server error'
            : err.message || 'Internal server error';

    return res.status(statusCode).json({ message: safeMessage });
};

module.exports = errorHandler;
