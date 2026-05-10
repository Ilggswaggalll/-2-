import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/analytics';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

// Глобальные KPI (заказы, выручка, ср.чек)
export const fetchKPI = async (startDate, endDate) => {
    const response = await api.get('/kpi', {
        params: { startDate, endDate }
    });
    return response.data;
};

// Динамика заказов
export const fetchOrdersTrend = async (startDate, endDate, granularity = 'day') => {
    const response = await api.get('/trends/orders', {
        params: { startDate, endDate, granularity }
    });
    return response.data;
};

// Динамика выручки
export const fetchRevenueTrend = async (startDate, endDate, granularity = 'day') => {
    const response = await api.get('/trends/revenue', {
        params: { startDate, endDate, granularity }
    });
    return response.data;
};

// Список кофеен
export const fetchCoffeeshops = async (startDate, endDate, page = 1, limit = 10, sortBy = 'orders') => {
    const response = await api.get('/coffeeshops', {
        params: { startDate, endDate, page, limit, sortBy }
    });
    return response.data;
};

// Аналитика по кофейне
export const fetchShopAnalytics = async (shopId, startDate, endDate) => {
    const response = await api.get(`/coffeeshops/${shopId}/analytics`, {
        params: { startDate, endDate }
    });
    return response.data;
};

// Прогноз
export const fetchForecast = async (metricType, startDate, endDate, shopId = null, days = 7) => {
    const params = { startDate, endDate, days };
    if (shopId) params.shopId = shopId;
    const response = await api.get(`/forecast/${metricType}`, { params });
    return response.data;
};
// Сравнение с прошлым периодом
export const fetchComparison = async (startDate, endDate, shopId = null) => {
    const params = { startDate, endDate };
    if (shopId) params.shopId = shopId;
    const response = await api.get('/comparison', { params });
    return response.data;
};

// Часы пик
export const fetchPeakHours = async (startDate, endDate, shopId = null) => {
    const params = { startDate, endDate };
    if (shopId) params.shopId = shopId;
    const response = await api.get('/peak-hours', { params });
    return response.data;
};

// Топ товаров
export const fetchTopProducts = async (startDate, endDate, limit = 10) => {
    const response = await api.get('/top-products', {
        params: { startDate, endDate, limit }
    });
    return response.data;
};

export default api;