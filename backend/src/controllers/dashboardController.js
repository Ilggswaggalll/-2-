const AnalyticsService = require('../services/analyticsService');
const FiltersDto = require('../dtos/filtersDto');

class DashboardController {
    constructor() {
        this.analyticsService = new AnalyticsService();
    }

    getGlobalKPI = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const kpi = await this.analyticsService.getGlobalKPI(filters);
            res.json(kpi);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getOrdersTrend = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const trend = await this.analyticsService.getOrdersTrend(filters);
            res.json(trend);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getRevenueTrend = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const trend = await this.analyticsService.getRevenueTrend(filters);
            res.json(trend);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getCoffeeshopsList = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const sortBy = req.query.sortBy || 'orders';

            const shops = await this.analyticsService.getCoffeeshopsList(
                filters.startDate,
                filters.endDate,
                page,
                limit,
                sortBy
            );
            res.json(shops);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    getCoffeeshopAnalytics = async (req, res) => {
        try {
            const { shopId } = req.params;
            const filters = FiltersDto.fromQuery(req.query);

            // Используем сервис — там уже есть вся логика
            const analytics = await this.analyticsService.getCoffeeshopAnalytics(shopId, filters);

            res.json(analytics);
        } catch (error) {
            console.error('Error in getCoffeeshopAnalytics:', error);
            res.status(500).json({ error: error.message });
        }
    };

    getTopShopsByDate = async (req, res) => {
        try {
            const { date } = req.params;
            const limit = parseInt(req.query.limit) || 5;

            const shops = await this.analyticsService.getTopShopsByDate(date, limit);
            res.json(shops);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    getTopShopsByRevenue = async (req, res) => {
        try {
            const { date } = req.params;
            const limit = parseInt(req.query.limit) || 5;

            const shops = await this.analyticsService.getTopShopsByRevenue(date, limit);
            res.json(shops);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    getTopShopsByHourInPeriod = async (req, res) => {
        try {
            const { hour, startDate, endDate, limit = 5 } = req.query;
            const shops = await this.analyticsService.getTopShopsByHourInPeriod(hour, startDate, endDate, parseInt(limit));
            res.json(shops);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    getForecast = async (req, res) => {
        try {
            const metricType = req.params.metricType; // 'orders' or 'revenue'
            const filters = FiltersDto.fromQuery(req.query);
            const shopId = req.query.shopId || null;
            const days = parseInt(req.query.days) || 7;

            const forecast = await this.analyticsService.getForecast(metricType, filters, shopId, days);
            res.json(forecast);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getComparison = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const shopId = req.query.shopId || null;

            // Получаем текущий период
            const [currentOrders, currentRevenue, previousOrders, previousRevenue] = await Promise.all([
                this.analyticsService.repository.getOrdersCount(filters.startDate, filters.endDate, shopId),
                this.analyticsService.repository.getRevenue(filters.startDate, filters.endDate, shopId),
                this.analyticsService.repository.getOrdersCount(
                    this.getPreviousDate(filters.startDate, filters.endDate),
                    this.getPreviousDate(filters.startDate, filters.endDate, true),
                    shopId
                ),
                this.analyticsService.repository.getRevenue(
                    this.getPreviousDate(filters.startDate, filters.endDate),
                    this.getPreviousDate(filters.startDate, filters.endDate, true),
                    shopId
                )
            ]);

            res.json({
                orders: {
                    current: currentOrders,
                    previous: previousOrders,
                    changePercent: previousOrders > 0 ? ((currentOrders - previousOrders) / previousOrders) * 100 : 0
                },
                revenue: {
                    current: currentRevenue,
                    previous: previousRevenue,
                    changePercent: previousRevenue > 0 ? ((currentRevenue - previousRevenue) / previousRevenue) * 100 : 0
                }
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

// Хелпер для вычисления предыдущего периода
    getPreviousDate(startDate, endDate, isEnd = false) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));

        if (isEnd) {
            const newEnd = new Date(start);
            newEnd.setDate(newEnd.getDate() - 1);
            return newEnd.toISOString().split('T')[0];
        } else {
            const newStart = new Date(start);
            newStart.setDate(newStart.getDate() - diffDays);
            return newStart.toISOString().split('T')[0];
        }
    }


    // Часы пик
    getPeakHours = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const shopId = req.query.shopId || null;

            const hourlyData = await this.analyticsService.repository.getHourlyDistribution(
                shopId,
                filters.startDate,
                filters.endDate
            );

            // Форматируем часы (0 -> 0:00, 12 -> 12:00 и т.д.)
            const formattedData = [];
            for (let i = 0; i <= 23; i++) {
                const found = hourlyData.find(h => parseInt(h.hour) === i);
                formattedData.push({
                    hour: `${i}:00`,
                    orders: found ? parseInt(found.orders_count) : 0
                });
            }

            res.json(formattedData);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    // Топ товаров
    getTopProducts = async (req, res) => {
        try {
            const filters = FiltersDto.fromQuery(req.query);
            const limit = parseInt(req.query.limit) || 10;

            const query = `
      SELECT 
        mi.name as name,
        SUM(oi.quantity) as count
      FROM menu_items mi
      JOIN order_items oi ON mi.id = oi.menu_item_id
      JOIN orders o ON oi.order_id = o.id
      WHERE o.created_at BETWEEN $1 AND $2
      GROUP BY mi.id, mi.name
      ORDER BY count DESC
      LIMIT $3
    `;

            const pool = require('../config/database');
            const result = await pool.query(query, [filters.startDate, filters.endDate, limit]);

            res.json(result.rows);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    getTopProductsByDateForShop = async (req, res) => {
        try {
            const { shopId, date } = req.params;
            const limit = parseInt(req.query.limit) || 5;
            const products = await this.analyticsService.getTopProductsByDateForShop(shopId, date, limit);
            res.json(products);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    getTopProductsByHourForShop = async (req, res) => {
        try {
            const { shopId, hour } = req.params;
            const { startDate, endDate, limit = 5 } = req.query;
            const products = await this.analyticsService.getTopProductsByHourForShop(
                shopId, hour, startDate, endDate, parseInt(limit)
            );
            res.json(products);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };
}

module.exports = DashboardController;