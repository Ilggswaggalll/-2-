import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, TrendingUp, Wallet, MapPin, Clock } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { KPICard } from './KPICard.jsx';
import { OrdersChart } from './OrdersChart.jsx';
import { RevenueChart } from './RevenueChart.jsx';
import { PeakHoursChart } from './PeakHoursChart.jsx';
import { TopProductsChart } from './TopProductsChart.jsx';
import { fetchShopAnalytics, fetchComparison } from '../services/api.js';
import { getDateRangeFromPreset } from '../utils/dateUtils.js';
import { ForecastChart } from './ForecastChart.jsx';
import { fetchForecast, fetchTopProductsByDateForShop, fetchTopProductsByHourForShop } from '../services/api.js';
import { ShopLocationMap } from './ShopLocationMap.jsx';
import {AnalyticsModal} from "./AnalyticsModal.jsx";

export default function ShopAnalyticsPage({ shop, dateRange, onBack, onTabChange }) {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [comparison, setComparison] = useState({ orders: { changePercent: 0 }, revenue: { changePercent: 0 } });
    const [activeTab, setActiveTab] = useState('orders');
    const [forecastDays, setForecastDays] = useState(7);
    const [ordersForecast, setOrdersForecast] = useState(null);
    const [revenueForecast, setRevenueForecast] = useState(null);

    // для модалки заказов/выручки (топ-5 товаров по дате)
    const [isProductsModalOpen, setIsProductsModalOpen] = useState(false);
    const [selectedProductsDate, setSelectedProductsDate] = useState('');
    const [topProductsByDate, setTopProductsByDate] = useState([]);

    // для модалки часов пик (топ-5 товаров по часу)
    const [isProductsByHourModalOpen, setIsProductsByHourModalOpen] = useState(false);
    const [selectedProductsHour, setSelectedProductsHour] = useState('');
    const [topProductsByHour, setTopProductsByHour] = useState([]);

    const [forecastKPIs, setForecastKPIs] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        averageCheck: 0
    });

    // При изменении вкладки
    const handleTabChange = (tab) => {
        setActiveTab(tab);
        if (onTabChange) {
            onTabChange(tab === 'forecast');
        }
    };

    const loadForecast = async (days) => {
        try {
            const endDate = new Date();
            const startDate = new Date();
            const historicalDays = days === 7 ? 14 : 30;
            startDate.setDate(endDate.getDate() - historicalDays);

            const startDateStr = startDate.toISOString().split('T')[0];
            const endDateStr = endDate.toISOString().split('T')[0];

            const [ordersForecastData, revenueForecastData] = await Promise.all([
                fetchForecast('orders', startDateStr, endDateStr, shop.id, days),
                fetchForecast('revenue', startDateStr, endDateStr, shop.id, days)
            ]);

            setOrdersForecast(ordersForecastData);
            setRevenueForecast(revenueForecastData);

            const totalOrders = ordersForecastData?.forecastValues?.reduce((sum, val) => sum + val, 0) || 0;
            const totalRevenue = revenueForecastData?.forecastValues?.reduce((sum, val) => sum + val, 0) || 0;
            const avgCheck = totalOrders > 0 ? totalRevenue / totalOrders : 0;

            setForecastKPIs({
                totalOrders: Math.round(totalOrders),
                totalRevenue: Math.round(totalRevenue),
                averageCheck: Math.round(avgCheck)
            });
        } catch (error) {
            console.error('Error loading forecast:', error);
        }
    };

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            const { startDate, endDate } = getDateRangeFromPreset(dateRange);

            try {
                const [analytics, comparisonData] = await Promise.all([
                    fetchShopAnalytics(shop.id, startDate, endDate),
                    fetchComparison(startDate, endDate, shop.id)
                ]);

                console.log('Shop analytics:', analytics);
                setData(analytics);
                setComparison(comparisonData);

                await loadForecast(forecastDays);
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

    useEffect(() => {
        if (!loading && data) {
            loadForecast(forecastDays);
        }
    }, [forecastDays]);

    // Обработчик клика по графику заказов/выручки (топ-5 товаров)
    const handleChartPointClickForProducts = async (date) => {
        setSelectedProductsDate(date);
        try {
            const [day, month, year] = date.split('.');
            const formattedDate = `${year}-${month}-${day}`;
            const data = await fetchTopProductsByDateForShop(shop.id, formattedDate, 5);
            setTopProductsByDate(data);
            setIsProductsModalOpen(true);
        } catch (error) {
            console.error('Error fetching products by date:', error);
            setTopProductsByDate([]);
            setIsProductsModalOpen(true);
        }
    };

    // Обработчик клика по столбцу часов пик (топ-5 товаров)
    const handleHourBarClickForProducts = async (hour) => {
        setSelectedProductsHour(hour);
        try {
            const { startDate, endDate } = getDateRangeFromPreset(dateRange);
            const data = await fetchTopProductsByHourForShop(shop.id, hour, startDate, endDate, 5);
            setTopProductsByHour(data);
            setIsProductsByHourModalOpen(true);
        } catch (error) {
            console.error('Error fetching products by hour:', error);
            setTopProductsByHour([]);
            setIsProductsByHourModalOpen(true);
        }
    };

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

    console.log('ordersForecast:', ordersForecast);
    console.log('revenueForecast:', revenueForecast);

    // Дефолтная картинка если нет в БД
    const defaultImage = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=2070&auto=format&fit=crop';
    const backgroundImage = shop.coffee_shop_image || defaultImage;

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

            {/* Заголовок кофейни с картинкой (заблуренной и затемнённой) */}
            <div className="relative rounded-lg overflow-hidden mb-8 h-48">
                {/* Фоновое изображение с blur и затемнением */}
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url(${backgroundImage})`,
                        filter: 'blur(2px) brightness(0.9)',
                        transform: 'scale(1.05)'
                    }}
                />

                {/* Затемняющий слой */}
                <div className="absolute inset-0 bg-black/50" />

                {/* Контент поверх картинки */}
                <div className="relative z-10 h-full flex flex-col justify-end p-6">
                    <h2 className="text-2xl text-white font-bold mb-2">{shop.name}</h2>

                    <div className="flex flex-wrap gap-4 text-sm text-neutral-200">
                        {shop.address && (
                            <div className="flex items-center gap-1.5">
                                <MapPin size={14} className="text-cyan-400" />
                                <span>{shop.address}</span>
                            </div>
                        )}
                        {(shop.opening_time || shop.closing_time) && (
                            <div className="flex items-center gap-1.5">
                                <Clock size={14} className="text-cyan-400" />
                                <span>
                                    {shop.opening_time?.slice(0,5) || '—'} — {shop.closing_time?.slice(0,5) || '—'}
                                </span>
                            </div>
                        )}
                    </div>

                    {shop.description && (
                        <p className="text-neutral-300 text-sm mt-2 max-w-2xl">{shop.description}</p>
                    )}
                </div>
            </div>

            {/* KPI Cards */}
            {activeTab === 'forecast' ? (
                <div className="flex gap-6 mb-8 items-stretch">
                    {/* Левая колонка — прогнозные KPI в столбик */}
                    <div className="w-7/12 flex flex-col gap-4">
                        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700 flex-1">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-neutral-400">Прогноз заказов</h3>
                                <ShoppingCart className="text-cyan-400" size={24} />
                            </div>
                            <div className="text-3xl text-white mb-1">{forecastKPIs.totalOrders.toLocaleString()} заказов</div>
                            <div className="text-sm text-neutral-500">на следующие {forecastDays} дней</div>
                            <div className="mt-2 text-xs text-cyan-400/70">⚠️ Прогноз, не фактические данные</div>
                        </div>

                        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700 flex-1">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-neutral-400">Прогноз выручки</h3>
                                <Wallet className="text-cyan-400" size={24} />
                            </div>
                            <div className="text-3xl text-white mb-1">₽{forecastKPIs.totalRevenue.toLocaleString()}</div>
                            <div className="text-sm text-neutral-500">на следующие {forecastDays} дней</div>
                            <div className="mt-2 text-xs text-cyan-400/70">⚠️ Прогноз, не фактические данные</div>
                        </div>

                        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700 flex-1">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="text-neutral-400">Прогноз среднего чека</h3>
                                <TrendingUp className="text-cyan-400" size={24} />
                            </div>
                            <div className="text-3xl text-white mb-1">₽{forecastKPIs.averageCheck.toLocaleString()}</div>
                            <div className="text-sm text-neutral-500">на основе скользящего среднего</div>
                            <div className="mt-2 text-xs text-cyan-400/70">⚠️ Прогноз, не фактические данные</div>
                        </div>
                    </div>

                    {/* Правая колонка — карта с точкой кофейни */}
                    <div className="w-5/12 flex">
                        <div className="bg-neutral-800 rounded-lg shadow-lg border border-neutral-700 overflow-hidden w-full flex flex-col">
                            <div className="flex-1" style={{ minHeight: '300px' }}>
                                <ShopLocationMap shop={shop}
                                                 kpi = {forecastKPIs}
                                                 activeTab={activeTab}
                                                  />
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="flex gap-6 mb-8 items-stretch">
                    {/* Левая колонка — KPI карточки в столбик */}
                    <div className="w-7/12 flex flex-col gap-4">
                        <KPICard
                            title="Всего заказов"
                            value={data.kpi.totalOrders.toLocaleString()}
                            icon={ShoppingCart}
                            trend={`${comparison.orders.changePercent > 0 ? '+' : ''}${comparison.orders.changePercent.toFixed(1)}% за период`}
                            trendUp={comparison.orders.changePercent >= 0}
                        />
                        <KPICard
                            title="Выручка"
                            value={`₽${data.kpi.totalRevenue.toLocaleString()}`}
                            icon={Wallet}
                            trend={`${comparison.revenue.changePercent > 0 ? '+' : ''}${comparison.revenue.changePercent.toFixed(1)}% за период`}
                            trendUp={comparison.revenue.changePercent >= 0}
                        />
                        <KPICard
                            title="Средний чек"
                            value={`₽${Math.round(data.kpi.averageCheck).toLocaleString()}`}
                            icon={TrendingUp}
                            trend=""
                        />
                    </div>

                    {/* Правая колонка — карта с точкой кофейни */}
                    <div className="w-5/12 flex">
                        <div className="bg-neutral-800 rounded-lg shadow-lg border border-neutral-700 overflow-hidden w-full flex flex-col">
                            <div className="flex-1" style={{ minHeight: '300px' }}>
                                <ShopLocationMap shop={shop}
                                                 kpi = {data.kpi}
                                                 activeTab={activeTab}/>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tabs */}
            <Tabs.Root value={activeTab} onValueChange={handleTabChange} className="w-full">
                <Tabs.List className="flex gap-2 border-b border-neutral-800 mb-6 flex-wrap">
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
                    <OrdersChart
                        data={data.ordersTrend}
                        onPointClick={handleChartPointClickForProducts}
                    />
                </Tabs.Content>

                <Tabs.Content value="revenue">
                    <RevenueChart
                        data={data.revenueTrend}
                        onPointClick={handleChartPointClickForProducts}
                    />
                </Tabs.Content>

                <Tabs.Content value="products">
                    <TopProductsChart data={data.topProducts} />
                </Tabs.Content>

                <Tabs.Content value="hours">
                    <PeakHoursChart
                        data={data.peakHours}
                        onBarClick={handleHourBarClickForProducts}
                    />
                </Tabs.Content>

                <Tabs.Content value="forecast" className="space-y-8">
                    <div className="flex items-center justify-end gap-4">
                        <span className="text-neutral-400 text-sm">Период прогноза:</span>
                        <div className="flex gap-2 bg-neutral-800 rounded-lg p-1 border border-neutral-700">
                            <button
                                onClick={() => setForecastDays(7)}
                                className={`px-4 py-1.5 rounded-md text-sm transition-all ${
                                    forecastDays === 7
                                        ? 'bg-cyan-400 text-black font-medium'
                                        : 'text-neutral-400 hover:text-white'
                                }`}
                            >
                                Неделя
                            </button>
                            <button
                                onClick={() => setForecastDays(30)}
                                className={`px-4 py-1.5 rounded-md text-sm transition-all ${
                                    forecastDays === 30
                                        ? 'bg-cyan-400 text-black font-medium'
                                        : 'text-neutral-400 hover:text-white'
                                }`}
                            >
                                Месяц
                            </button>
                        </div>
                    </div>

                    <ForecastChart data={ordersForecast} title="Прогноз заказов" />
                    <ForecastChart data={revenueForecast} title="Прогноз выручки" />
                </Tabs.Content>
            </Tabs.Root>

            <AnalyticsModal
                isOpen={isProductsModalOpen}
                onClose={() => setIsProductsModalOpen(false)}
                title={`Топ-5 товаров за ${selectedProductsDate}`}
                items={topProductsByDate}
                valueKey="total_quantity"
                valueLabel="шт."
                isClickable={false}
            />

            <AnalyticsModal
                isOpen={isProductsByHourModalOpen}
                onClose={() => setIsProductsByHourModalOpen(false)}
                title={`Топ-5 товаров в ${selectedProductsHour}`}
                items={topProductsByHour}
                valueKey="total_quantity"
                valueLabel="шт."
                isClickable={false}
            />
        </div>
    );
}