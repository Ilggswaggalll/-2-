require('dotenv').config();

const request = require('supertest');
const app = require('../src/app');

describe('Analytics API Tests', () => {

    // Тест 1: Health check
    describe('GET /health', () => {
        it('should return 200 and OK status', async () => {
            const response = await request(app)
                .get('/health')
                .expect(200);

            expect(response.body).toHaveProperty('status', 'OK');
            expect(response.body).toHaveProperty('timestamp');
        });
    });

    // Тест 2: Получение KPI
    describe('GET /api/analytics/kpi', () => {
        it('should return KPI with orders, revenue and average check', async () => {
            const response = await request(app)
                .get('/api/analytics/kpi')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01' })
                .expect(200);

            expect(response.body).toHaveProperty('totalOrders');
            expect(response.body).toHaveProperty('totalRevenue');
            expect(response.body).toHaveProperty('averageCheck');
        });
    });

    // Тест 3: Динамика заказов
    describe('GET /api/analytics/trends/orders', () => {
        it('should return orders trend with labels and values', async () => {
            const response = await request(app)
                .get('/api/analytics/trends/orders')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01', granularity: 'day' })
                .expect(200);

            expect(response.body).toHaveProperty('labels');
            expect(response.body).toHaveProperty('values');
            expect(Array.isArray(response.body.labels)).toBe(true);
            expect(Array.isArray(response.body.values)).toBe(true);
        });
    });

    // Тест 4: Динамика выручки
    describe('GET /api/analytics/trends/revenue', () => {
        it('should return revenue trend with labels and values', async () => {
            const response = await request(app)
                .get('/api/analytics/trends/revenue')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01', granularity: 'day' })
                .expect(200);

            expect(response.body).toHaveProperty('labels');
            expect(response.body).toHaveProperty('values');
        });
    });

    // Тест 5: Список кофеен
    describe('GET /api/analytics/coffeeshops', () => {
        it('should return list of coffee shops with pagination', async () => {
            const response = await request(app)
                .get('/api/analytics/coffeeshops')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01', page: 1, limit: 5 })
                .expect(200);

            expect(response.body).toHaveProperty('items');
            expect(response.body).toHaveProperty('total');
            expect(response.body).toHaveProperty('page');
            expect(response.body).toHaveProperty('totalPages');
            expect(Array.isArray(response.body.items)).toBe(true);
        });
    });

    // Тест 6: Часы пик
    describe('GET /api/analytics/peak-hours', () => {
        it('should return peak hours distribution', async () => {
            const response = await request(app)
                .get('/api/analytics/peak-hours')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01' })
                .expect(200);

            expect(Array.isArray(response.body)).toBe(true);
        });
    });

    // Тест 7: Прогноз заказов
    describe('GET /api/analytics/forecast/orders', () => {
        it('should return forecast for orders', async () => {
            const response = await request(app)
                .get('/api/analytics/forecast/orders')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01', days: 7 })
                .expect(200);

            expect(response.body).toHaveProperty('historicalValues');
            expect(response.body).toHaveProperty('forecastValues');
        });
    });

    // Тест 8: Прогноз выручки
    describe('GET /api/analytics/forecast/revenue', () => {
        it('should return forecast for revenue', async () => {
            const response = await request(app)
                .get('/api/analytics/forecast/revenue')
                .query({ startDate: '2026-04-01', endDate: '2026-05-01', days: 7 })
                .expect(200);

            expect(response.body).toHaveProperty('forecastValues');
        });
    });

    // Тест 9: Сравнение с прошлым периодом
    describe('GET /api/analytics/comparison', () => {
        it('should return comparison with previous period', async () => {
            const response = await request(app)
                .get('/api/analytics/comparison')
                .query({ startDate: '2026-05-01', endDate: '2026-05-10' })
                .expect(200);

            expect(response.body).toHaveProperty('orders');
            expect(response.body).toHaveProperty('revenue');
            expect(response.body.orders).toHaveProperty('changePercent');
        });
    });
});