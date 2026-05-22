const AnalyticsRepository = require('../repositories/analyticsRepository');
const ForecastCalculator = require('./forecastCalculator');
const KpiDto = require('../dtos/kpiDto');

class AnalyticsService {
    constructor() {
        this.repository = new AnalyticsRepository();
        this.forecastCalculator = new ForecastCalculator();
    }

    async getGlobalKPI(filters) {
        const [ordersCount, revenue] = await Promise.all([
            this.repository.getOrdersCount(filters.startDate, filters.endDate),
            this.repository.getRevenue(filters.startDate, filters.endDate)
        ]);

        return KpiDto.fromData(ordersCount, revenue);
    }

    async getOrdersTrend(filters, shopId = null) {
        const trendData = await this.repository.getOrdersByDateGranularity(
            filters.startDate,
            filters.endDate,
            filters.granularity,
            shopId
        );

        return {
            labels: trendData.map(item => new Date(item.period).toLocaleDateString()),
            values: trendData.map(item => parseInt(item.orders))
        };
    }

    async getCoffeeshopsList(startDate, endDate, page, limit, sortBy) {
        return await this.repository.getCoffeeshopsList(startDate, endDate, page, limit, sortBy);
    }

    async getTopShopsByDate(date, limit = 5) {
        return await this.repository.getTopShopsByDate(date, limit);
    }

    async getTopShopsByRevenue(date, limit = 5) {
        return await this.repository.getTopShopsByRevenue(date, limit);
    }

    async getTopShopsByHourInPeriod(hour, startDate, endDate, limit = 5) {
        return await this.repository.getTopShopsByHourInPeriod(hour, startDate, endDate, limit);
    }

    async getTopProductsByDateForShop(shopId, date, limit = 5) {
        return await this.repository.getTopProductsByDateForShop(shopId, date, limit);
    }

    async getTopProductsByHourForShop(shopId, hour, startDate, endDate, limit = 5) {
        return await this.repository.getTopProductsByHourForShop(shopId, hour, startDate, endDate, limit);
    }

    async getTopProductsByShop(shopId, filters, limit = 5) {
        return await this.repository.getTopProductsByShop(
            shopId,
            filters.startDate,
            filters.endDate,
            limit
        );
    }

    async getCoffeeshopAnalytics(shopId, filters) {
        const [shop, kpi, ordersTrend, revenueTrend, topProducts, peakHours, weeklyActivity] = await Promise.all([
            this.repository.getCoffeeshopById(shopId),
            this.getShopKPI(shopId, filters),
            this.getOrdersTrend(filters, shopId),
            this.getRevenueTrend(filters, shopId),
            this.repository.getTopProductsByShop(shopId, filters.startDate, filters.endDate, 5),
            this.repository.getHourlyDistribution(shopId, filters.startDate, filters.endDate),
            this.repository.getWeeklyDistribution(shopId, filters.startDate, filters.endDate)
        ]);

        return {
            shopId: shop.id,
            shopName: shop.name,
            shopAddress: shop.address,
            kpi: kpi,
            ordersTrend: ordersTrend,
            revenueTrend: revenueTrend,
            topProducts: topProducts,
            peakHours: peakHours,
            weeklyActivity: weeklyActivity
        };
    }

    async getShopKPI(shopId, filters) {
        const [ordersCount, revenue] = await Promise.all([
            this.repository.getOrdersCount(filters.startDate, filters.endDate, shopId),
            this.repository.getRevenue(filters.startDate, filters.endDate, shopId)
        ]);

        return KpiDto.fromData(ordersCount, revenue);
    }

    async getRevenueTrend(filters, shopId = null) {
        let query = `
    SELECT DATE_TRUNC($1, created_at) as period, SUM(total_amount) as revenue
    FROM orders
    WHERE created_at BETWEEN $2 AND $3
  `;
        const params = [filters.granularity, filters.startDate, filters.endDate];
        if (shopId) {
            query += ` AND coffee_shop_id = $4`;
            params.push(shopId);
        }
        query += ` GROUP BY period ORDER BY period`;

        const pool = require('../config/database');
        const result = await pool.query(query, params);

        return {
            labels: result.rows.map(item => new Date(item.period).toLocaleDateString()),
            values: result.rows.map(item => parseInt(item.revenue))
        };
    }

    async getForecast(metricType, filters, shopId = null, daysToForecast = 7) {
        // Используем даты из filters (учитываем выбранный период в хедере)
        const historical = await this.repository.getHistoricalData(
            metricType,
            filters.startDate,
            filters.endDate,  // Используем endDate из фильтра
            shopId
        );

        const historicalValues = historical.map(h => h.value);

        if (historicalValues.length < 3) {
            return {
                historicalLabels: historical.map(h => h.date),
                historicalValues: historicalValues,
                forecastLabels: [],
                forecastValues: [],
                confidenceLower: [],
                confidenceUpper: []
            };
        }

        const forecastValues = this.forecastCalculator.movingAverage(historicalValues, daysToForecast);
        const confidence = this.forecastCalculator.calculateConfidenceInterval(historicalValues, forecastValues);

        // Генерируем даты прогноза, начиная с последней даты исторических данных
        const lastHistoricalDate = historical.length > 0
            ? new Date(historical[historical.length - 1].date)
            : new Date();

        const forecastLabels = [];
        for (let i = 1; i <= daysToForecast; i++) {
            const d = new Date(lastHistoricalDate);
            d.setDate(lastHistoricalDate.getDate() + i);
            forecastLabels.push(d.toLocaleDateString());
        }

        return {
            historicalLabels: historical.map(h => new Date(h.date).toLocaleDateString()),
            historicalValues: historicalValues,
            forecastLabels: forecastLabels,
            forecastValues: forecastValues,
            confidenceLower: confidence.lower.slice(0, daysToForecast),
            confidenceUpper: confidence.upper.slice(0, daysToForecast)
        };
    }
}

module.exports = AnalyticsService;