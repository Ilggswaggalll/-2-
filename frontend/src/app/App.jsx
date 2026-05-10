import { useState, useEffect } from 'react';
import { ShoppingCart, TrendingUp, Wallet, ArrowLeft } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { KPICard } from './components/KPICard.jsx';
import { DateRangePicker } from './components/DateRangePicker.jsx';
import { OrdersChart } from './components/OrdersChart.jsx';
import { RevenueChart } from './components/RevenueChart.jsx';
import { CoffeeShopsTable } from './components/CoffeeShopsTable.jsx';
import { PeakHoursChart } from './components/PeakHoursChart.jsx';
import { fetchKPI, fetchOrdersTrend, fetchRevenueTrend,
    fetchCoffeeshops, fetchComparison, fetchPeakHours } from './services/api.js';
import { getDateRangeFromPreset } from './utils/dateUtils.js';
import ShopAnalyticsPage from './components/ShopAnalyticsPage.jsx';
import { ForecastChart } from './components/ForecastChart.jsx';
import { fetchForecast } from './services/api.js';

/**
 * Main App component
 */
export default function App() {
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('week');
    const [kpi, setKpi] = useState({ totalOrders: 0, totalRevenue: 0, averageCheck: 0 });
    const [comparison, setComparison] = useState({ orders: { changePercent: 0 }, revenue: { changePercent: 0 } });
    const [ordersTrend, setOrdersTrend] = useState({ labels: [], values: [] });
    const [revenueTrend, setRevenueTrend] = useState({ labels: [], values: [] });
    const [coffeeShops, setCoffeeShops] = useState({ items: [], total: 0 });
    const [peakHours, setPeakHours] = useState([]);
    const [activeTab, setActiveTab] = useState('orders');
    const [selectedShop, setSelectedShop] = useState(null);
    const [showShopAnalytics, setShowShopAnalytics] = useState(false);
    const [ordersForecast, setOrdersForecast] = useState(null);
    const [revenueForecast, setRevenueForecast] = useState(null);

    // Обработка нажатия по кофейне в рейтинге
    const handleShopClick = (shopId, shopName) => {
        setSelectedShop({ id: shopId, name: shopName });
        setShowShopAnalytics(true);
    };

    // Возврат к общему дашборду со страницы кофейни
    const handleBackToGlobal = () => {
        setShowShopAnalytics(false);
        setSelectedShop(null);
    };

    // Функция загрузки данных
    const loadData = async (rangeId) => {
        setLoading(true);
        const { startDate, endDate } = getDateRangeFromPreset(rangeId);

        try {
            const [kpiData, ordersTrendData,
                revenueTrendData, shopsData,
                comparisonData,
                peakHoursData,
                ordersForecastData,
                revenueForecastData] = await Promise.all([
                fetchKPI(startDate, endDate),
                fetchOrdersTrend(startDate, endDate, 'day'),
                fetchRevenueTrend(startDate, endDate, 'day'),
                fetchCoffeeshops(startDate, endDate, 1, 10, 'orders'),
                fetchComparison(startDate, endDate),
                fetchPeakHours(startDate, endDate),
                fetchForecast('orders', startDate, endDate, null, 7),
                fetchForecast('revenue', startDate, endDate, null, 7)
            ]);

            setKpi(kpiData);
            setOrdersTrend(ordersTrendData);
            setRevenueTrend(revenueTrendData);
            setCoffeeShops(shopsData);
            setComparison(comparisonData);
            setPeakHours(peakHoursData);
            setOrdersForecast(ordersForecastData);
            setRevenueForecast(revenueForecastData);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Загрузка при монтировании и при смене dateRange
    useEffect(() => {
        loadData(dateRange);
    }, [dateRange]);

    // Обработчик смены периода
    const handleDateRangeChange = (rangeId) => {
        setDateRange(rangeId);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-neutral-900 flex items-center justify-center">
                <div className="text-cyan-400 text-xl">Загрузка данных...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-900">
            {/* Header */}
            <header className="bg-black border-b border-neutral-800">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-black border-2 border-white px-3 py-2 flex items-center gap-2">
                            <h1 className="text-xl text-white font-bold tracking-tight">КОФЕИН.Аналитика</h1>
                        </div>
                    </div>
                    <DateRangePicker
                        currentRange={dateRange}
                        onRangeChange={handleDateRangeChange}
                    />
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 py-8">
                {!showShopAnalytics ? (
                    // Глобальная аналитика (по всем кофейням)
                    <>
                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <KPICard
                                title="Всего заказов"
                                value={kpi.totalOrders.toLocaleString()}
                                icon={ShoppingCart}
                                trend={`${comparison.orders.changePercent > 0 ? '+' : ''}${comparison.orders.changePercent.toFixed(1)}% за период`}
                                trendUp={comparison.orders.changePercent >= 0}
                            />
                            <KPICard
                                title="Выручка"
                                value={`₽${kpi.totalRevenue.toLocaleString()}`}
                                icon={Wallet}
                                trend={`${comparison.revenue.changePercent > 0 ? '+' : ''}${comparison.revenue.changePercent.toFixed(1)}% за период`}
                                trendUp={comparison.revenue.changePercent >= 0}
                            />
                            <KPICard
                                title="Средний чек"
                                value={`₽${Math.round(kpi.averageCheck).toLocaleString()}`}
                                icon={TrendingUp}
                                trend=""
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
                                    value="shops"
                                    className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors"
                                >
                                    Кофейни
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
                                <OrdersChart data={ordersTrend} />
                            </Tabs.Content>

                            <Tabs.Content value="revenue">
                                <RevenueChart data={revenueTrend} />
                            </Tabs.Content>

                            <Tabs.Content value="shops">
                                <CoffeeShopsTable
                                    data={coffeeShops.items}
                                    onShopClick={handleShopClick}
                                />
                            </Tabs.Content>

                            <Tabs.Content value="hours">
                                <PeakHoursChart data={peakHours} />
                            </Tabs.Content>

                            <Tabs.Content value="forecast" className="space-y-8">
                                <ForecastChart data={ordersForecast} title="Прогноз заказов на 7 дней" />
                                <ForecastChart data={revenueForecast} title="Прогноз выручки на 7 дней" />
                            </Tabs.Content>
                        </Tabs.Root>
                    </>
                ) : (
                    // Аналитика по выбранной кофейне
                    <ShopAnalyticsPage
                        shop={selectedShop}
                        dateRange={dateRange}
                        onBack={handleBackToGlobal}
                    />
                )}
            </main>
        </div>
    );
}