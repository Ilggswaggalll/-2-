require('dotenv').config();

const express = require('express');
const cors = require('cors');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();

// Настройки CORS — разрешаем всё для разработки
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/analytics', analyticsRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

module.exports = app;
