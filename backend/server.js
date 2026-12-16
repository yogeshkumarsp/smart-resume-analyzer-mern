
const dns = require('node:dns');
require('dotenv').config();

if (process.env.NODE_ENV !== 'production') {
    dns.setServers(['1.1.1.1', '1.0.0.1']);
}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const errorHandler = require('./middleware/errorMiddleware');
const { generalApiLimiter } = require('./middleware/rateLimitMiddleware');

const app = express();

// Security & Parsing Middleware
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '1mb' }));

// Allowed frontend domains
const allowedOrigins = [
    process.env.FRONTEND_URL,
    'https://frontend-gilt-two-97.vercel.app',
    'https://smart-resumeiq.vercel.app',
    'http://localhost:5173'
].filter(Boolean);

// CORS Configuration
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error('Not allowed by CORS'));
        },
        credentials: true
    })
);

app.use('/api', generalApiLimiter);

// Authentication routes
app.use('/api/auth', authRoutes);

// User routes
app.use('/api/user', userRoutes);

// Resume routes
app.use('/api/resumes', resumeRoutes);

// Health check route
app.get('/api/health', (req, res) => {
    const readyState = mongoose.connection.readyState;
    const isConnected = readyState === 1;

    res.status(isConnected ? 200 : 503).json({
        status: isConnected ? 'ok' : 'degraded',
        uptime: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
        database: {
            connected: isConnected,
            readyState
        }
    });
});

// Home route
app.get('/', (req, res) => {
    res.send('Smart Resume Analyzer MERN Backend is running!');
});

// Centralized error handler
app.use(errorHandler);

let server;

// Graceful shutdown handler for SIGTERM and SIGINT
const gracefulShutdown = (signal) => {
    console.log(`${signal} received. Starting graceful shutdown...`);

    const forceExitTimer = setTimeout(() => {
        console.error('Graceful shutdown timed out; forcing exit.');
        process.exit(1);
    }, 10000);

    forceExitTimer.unref();

    const closeDatabase = async () => {
        try {
            if (mongoose.connection.readyState !== 0) {
                await mongoose.connection.close(false);
                console.log('MongoDB connection closed.');
            }

            process.exit(0);
        } catch (err) {
            console.error('Error closing MongoDB connection:', err.message);
            process.exit(1);
        }
    };

    if (server) {
        server.close((err) => {
            if (err) {
                console.error('Error closing HTTP server:', err.message);
            } else {
                console.log('HTTP server closed.');
            }

            closeDatabase();
        });
    } else {
        closeDatabase();
    }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server after connecting to MongoDB
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

startServer();
