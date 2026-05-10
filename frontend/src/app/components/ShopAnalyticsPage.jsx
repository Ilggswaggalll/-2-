import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, TrendingUp, Wallet } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { KPICard } from './KPICard.jsx';
import { OrdersChart } from './OrdersChart.jsx';
import { RevenueChart } from './RevenueChart.jsx';
import { PeakHoursChart } from './PeakHoursChart.jsx';
import { TopProductsChart } from './TopProductsChart.jsx';
import { fetchShopAnalytics } from '../services/api.js';
import { getDateRangeFromPreset } from '../utils/dateUtils.js';

import { ForecastChart } from './ForecastChart.jsx';
import { fetchForecast } from '../services/api.js';


export default function ShopAnalyticsPage({ shop, dateRange, onBack }) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [activeTab, setActiveTab] = useState('orders');
    const [ordersForecast, setOrdersForecast] = useState(null);
    const [revenueForecast, setRevenueForecast] = useState(null);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const { startDate, endDate } = getDateRangeFromPreset(dateRange);

            try {
                const [ordersForecastData, revenueForecastData] = await Promise.all([
                    fetchForecast('orders', startDate, endDate, shop.id, 7),
                    fetchForecast('revenue', startDate, endDate, shop.id, 7)
                ]);

                setOrdersForecast(ordersForecastData);
                setRevenueForecast(revenueForecastData);
                const analytics = await fetchShopAnalytics(shop.id, startDate, endDate);
                console.log('Shop analytics:', analytics);
                setData(analytics);
            } catch (error) {
                console.error('Error loading shop analytics:', error);
            } finally {
                setLoading(false);
            }
        };

        if (shop?.id) {
            loadData();
        }
    }, [shop, dateRange]);

    if (loading) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <div className="text-cyan-400 text-center py-12">Загрузка данных кофейни...</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <div className="text-red-400 text-center py-12">Ошибка загрузки данных</div>
            </div>
        );
    }

    return (
        <div>
            {/* Кнопка назад */}
            <button
                onClick={onBack}
                className="mb-6 flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
                <ArrowLeft size={20} />
                Назад к общей аналитике
            </button>

            {/* Заголовок кофейни */}
            <div className="bg-black border border-neutral-800 rounded-lg p-6 mb-8">
                <h2 className="text-2xl text-white font-bold">{shop.name}</h2>
                <p className="text-neutral-400 mt-1">Детальная аналитика по кофейне</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <KPICard
                    title="Всего заказов"
                    value={data.kpi.totalOrders.toLocaleString()}
                    icon={ShoppingCart}
                />
                <KPICard
                    title="Выручка"
                    value={`₽${data.kpi.totalRevenue.toLocaleString()}`}
                    icon={Wallet}
                />
                <KPICard
                    title="Средний чек"
                    value={`₽${Math.round(data.kpi.averageCheck).toLocaleString()}`}
                    icon={TrendingUp}
                />
            </div>

            {/* Tabs */}
            <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="w-full">
                <Tabs.List className="flex gap-2 border-b border-neutral-800 mb-6">
                    <Tabs.Trigger
                        value="orders"
                        className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors"
                    >
                        Заказы
                    </Tabs.Trigger>
                    <Tabs.Trigger
                        value="revenue"
                        className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors"
                    >
                        Выручка
                    </Tabs.Trigger>
                    <Tabs.Trigger
                        value="products"
                        className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors"
                    >
                        Топ товаров
                    </Tabs.Trigger>
                    <Tabs.Trigger
                        value="hours"
                        className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors"
                    >
                        Часы пик
                    </Tabs.Trigger>

                    <Tabs.Trigger
                        value="forecast"
                        className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors"
                    >
                        Прогноз
                    </Tabs.Trigger>
                </Tabs.List>

                <Tabs.Content value="orders">
                    <OrdersChart data={data.ordersTrend} />
                </Tabs.Content>

                <Tabs.Content value="revenue">
                    <RevenueChart data={data.revenueTrend} />
                </Tabs.Content>

                <Tabs.Content value="products">
                    <TopProductsChart data={data.topProducts} />
                </Tabs.Content>

                <Tabs.Content value="hours">
                    <PeakHoursChart data={data.peakHours} />
                </Tabs.Content>

                <Tabs.Content value="forecast" className="space-y-8">
                    <ForecastChart data={ordersForecast} title="Прогноз заказов на 7 дней" />
                    <ForecastChart data={revenueForecast} title="Прогноз выручки на 7 дней" />
                </Tabs.Content>
            </Tabs.Root>
        </div>
    );
}