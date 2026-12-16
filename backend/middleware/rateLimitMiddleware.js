const { rateLimit } = require('express-rate-limit');

const buildLimiter = ({ windowMs, max, message }) =>
    rateLimit({
        windowMs,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (req, res) => {
            res.status(429).json({ message });
        }
    });

// General API limiter (100 requests per 15 minutes per IP)
const generalApiLimiter = buildLimiter({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP. Please try again in 15 minutes.'
});

// Strict limiter for login & registration (10 requests per 15 minutes per IP)
const authLimiter = buildLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many authentication attempts. Please try again in 15 minutes.'
});

// Limiter for Groq AI endpoints (20 requests per 15 minutes per IP)
const aiLimiter = buildLimiter({
    windowMs: 15 * 60 * 1000,
    max: 20,
    message: 'AI request limit exceeded. Please wait a few minutes before trying again.'
});

module.exports = {
    generalApiLimiter,
    authLimiter,
    aiLimiter
};
