const express = require('express');
const DashboardController = require('../controllers/dashboardController');

const router = express.Router();
const controller = new DashboardController();

// Глобальная аналитика
router.get('/kpi', controller.getGlobalKPI);
router.get('/trends/orders', controller.getOrdersTrend);
router.get('/trends/revenue', controller.getRevenueTrend);
router.get('/coffeeshops', controller.getCoffeeshopsList);
router.get('/peak-hours', controller.getPeakHours);
router.get('/top-products', controller.getTopProducts);

// Аналитика по кофейне
router.get('/coffeeshops/:shopId', controller.getCoffeeshopAnalytics);
router.get('/coffeeshops/:shopId/analytics', controller.getCoffeeshopAnalytics);

// Прогнозирование
router.get('/forecast/:metricType', controller.getForecast);
router.get('/comparison', controller.getComparison);

module.exports = router;