import { useState, useEffect } from 'react';
import { ShoppingCart, TrendingUp, Wallet, ArrowLeft } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { KPICard } from './components/KPICard.jsx';
import { DateRangePicker } from './components/DateRangePicker.jsx';
import { OrdersChart } from './components/OrdersChart.jsx';
import { RevenueChart } from './components/RevenueChart.jsx';
import { CoffeeShopsTable } from './components/CoffeeShopsTable.jsx';
import { PeakHoursChart } from './components/PeakHoursChart.jsx';
import {
    fetchKPI, fetchOrdersTrend, fetchRevenueTrend,
    fetchCoffeeshops, fetchComparison, fetchPeakHours, fetchForecast,
    fetchTopShopsByDate as fetchTopShopsByDateApi, fetchTopShopsByRevenue
} from './services/api.js';
import { getDateRangeFromPreset } from './utils/dateUtils.js';
import ShopAnalyticsPage from './components/ShopAnalyticsPage.jsx';
import { ForecastChart } from './components/ForecastChart.jsx';
import { CoffeeShopsMap } from './components/CoffeeShopsMap.jsx';
import { AnalyticsModal} from "./components/AnalyticsModal.jsx";

export default function App() {
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('week');
    const [forecastDays, setForecastDays] = useState(7);
    const [kpi, setKpi] = useState({ totalOrders: 0, totalRevenue: 0, averageCheck: 0 });
    const [comparison, setComparison] = useState({ orders: { changePercent: 0 }, revenue: { changePercent: 0 } });
    const [ordersTrend, setOrdersTrend] = useState({ labels: [], values: [] });
    const [revenueTrend, setRevenueTrend] = useState({ labels: [], values: [] });
    const [coffeeShops, setCoffeeShops] = useState({ items: [], total: 0, page: 1, totalPages: 1 });
    const [peakHours, setPeakHours] = useState([]);
    const [activeTab, setActiveTab] = useState('orders');
    const [selectedShop, setSelectedShop] = useState(null);
    const [showShopAnalytics, setShowShopAnalytics] = useState(false);
    const [ordersForecast, setOrdersForecast] = useState(null);
    const [revenueForecast, setRevenueForecast] = useState(null);
    const [isShopForecastTab, setIsShopForecastTab] = useState(false);

    // для модалки заказов
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState('');
    const [topCoffeeShops, setTopCoffeeShops] = useState([]);

    // для модалки выручки
    const [isRevenueModalOpen, setIsRevenueModalOpen] = useState(false);
    const [selectedRevenueDate, setSelectedRevenueDate] = useState('');
    const [topRevenueShops, setTopRevenueShops] = useState([]);

    // для модалки часов пик
    const [isHourModalOpen, setIsHourModalOpen] = useState(false);
    const [selectedHour, setSelectedHour] = useState('');
    const [topShopsByHour, setTopShopsByHour] = useState([]);

    // Поиск и пагинация
    const [searchQuery, setSearchQuery] = useState('');
    const [allCoffeeShops, setAllCoffeeShops] = useState([]);
    const [shopsPage, setShopsPage] = useState(1);
    const shopsPerPage = 5;

    // Прогнозные KPI
    const [forecastKPIs, setForecastKPIs] = useState({
        totalOrders: 0,
        totalRevenue: 0,
        averageCheck: 0
    });

    // Загрузка всех кофеен для поиска
    const loadAllShops = async () => {
        try {
            const { startDate, endDate } = getDateRangeFromPreset(dateRange);
            const allShops = await fetchCoffeeshops(startDate, endDate, 1, 999, 'orders');
            setAllCoffeeShops(allShops.items);
        } catch (error) {
            console.error('Error loading all shops:', error);
        }
    };

    useEffect(() => {
        loadAllShops();
    }, [dateRange]);

    // Фильтрация и пагинация
    const filteredShops = allCoffeeShops.filter(shop =>
        shop.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    const paginatedShops = filteredShops.slice(
        (shopsPage - 1) * shopsPerPage,
        shopsPage * shopsPerPage
    );
    const totalPages = Math.ceil(filteredShops.length / shopsPerPage);

    // Сброс страницы при поиске
    useEffect(() => {
        setShopsPage(1);
    }, [searchQuery]);

    // клик по кофейне на карте или в списке
    const handleShopClick = (shopId, shopName, shopDescription = '', shopAddress = '',
                             shopOpeningTime = '', shopClosingTime = '',
                             shopImage, shopLatitude, shopLongitude) => {
        setSelectedShop({
            id: shopId,
            name: shopName,
            description: shopDescription,
            address: shopAddress,
            opening_time: shopOpeningTime,
            closing_time: shopClosingTime,
            coffee_shop_image: shopImage,
            latitude: shopLatitude,
            longitude: shopLongitude,
        });
        setShowShopAnalytics(true);
    };

    // клик по точкам на графике заказов, выручки
    const handleChartClick = async (date) => {
        setSelectedDate(date);
        await fetchTopShopsByDate(date);
    };

    // получение топ 5 кофеен по дате
    const fetchTopShopsByDate = async (date) => {
        try {
            const [day, month, year] = date.split('.');
            const formattedDate = `${year}-${month}-${day}`;

            console.log('Fetching top shops for date:', formattedDate);

            // Используем импортированную функцию с новым именем
            const data = await fetchTopShopsByDateApi(formattedDate, 5);

            console.log('Response from API:', data);

            // Если данные есть — показываем модалку
            if (data && data.length > 0) {
                setTopCoffeeShops(data);
            } else {
                setTopCoffeeShops([]);
            }
            setIsModalOpen(true);
        } catch (error) {
            console.error('Error fetching top shops:', error);
            setTopCoffeeShops([]);
            setIsModalOpen(true);
        }
    };

    const handleRevenueChartClick = async (date) => {
        setSelectedRevenueDate(date);
        await fetchTopShopsByRevenueForDate(date);
    };

    const fetchTopShopsByRevenueForDate = async (date) => {
        try {
            const [day, month, year] = date.split('.');
            const formattedDate = `${year}-${month}-${day}`;

            const data = await fetchTopShopsByRevenue(formattedDate, 5);

            setTopRevenueShops(data);
            setIsRevenueModalOpen(true);
        } catch (error) {
            console.error('Error fetching top shops by revenue:', error);
            setTopRevenueShops([]);
            setIsRevenueModalOpen(true);
        }
    };

    const handleHourBarClick = (hour) => {
        setSelectedHour(hour);
        fetchTopShopsByHourInPeriod(hour);
    };

    const fetchTopShopsByHourInPeriod = async (hour) => {
        try {
            const { startDate, endDate } = getDateRangeFromPreset(dateRange);

            const response = await fetch(`http://localhost:8080/api/analytics/top-shops-by-hour?hour=${hour}&startDate=${startDate}&endDate=${endDate}&limit=5`);
            const data = await response.json();

            setTopShopsByHour(data);
            setIsHourModalOpen(true);
        } catch (error) {
            console.error('Error fetching top shops by hour:', error);
            setTopShopsByHour([]);
            setIsHourModalOpen(true);
        }
    };

    // Обработчик клика по кофейне в модалке
    const handleModalItemClick = (shopId, shopName) => {
        // Нужно найти полные данные кофейни в allCoffeeShops или сделать отдельный запрос
        const shop = allCoffeeShops.find(s => s.id === shopId);

        if (shop) {
            setSelectedShop({
                id: shop.id,
                name: shop.name,
                description: shop.description,
                address: shop.address,
                opening_time: shop.opening_time,
                closing_time: shop.closing_time,
                coffee_shop_image: shop.coffee_shop_image,
                latitude: shop.latitude,
                longitude: shop.longitude,
            });
            setShowShopAnalytics(true);
        }
    };

    const handleBackToGlobal = () => {
        setShowShopAnalytics(false);
        setSelectedShop(null);
        setIsShopForecastTab(false);

        // Топ 5 кофеен с максимальным количеством заказов в этот день/время

    };

    const handleShopsPageChange = (newPage) => {
        setShopsPage(newPage);
    };

    const loadForecast = async (rangeId, days) => {
        try {
            const endDate = new Date();
            const startDate = new Date();
            const historicalDays = days === 7 ? 14 : 30;
            startDate.setDate(endDate.getDate() - historicalDays);

            const startDateStr = startDate.toISOString().split('T')[0];
            const endDateStr = endDate.toISOString().split('T')[0];

            const [ordersForecastData, revenueForecastData] = await Promise.all([
                fetchForecast('orders', startDateStr, endDateStr, null, days),
                fetchForecast('revenue', startDateStr, endDateStr, null, days)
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

    const loadData = async (rangeId) => {
        setLoading(true);
        const { startDate, endDate } = getDateRangeFromPreset(rangeId);

        try {
            const [kpiData, ordersTrendData, revenueTrendData, shopsData, comparisonData, peakHoursData] = await Promise.all([
                fetchKPI(startDate, endDate),
                fetchOrdersTrend(startDate, endDate, 'day'),
                fetchRevenueTrend(startDate, endDate, 'day'),
                fetchCoffeeshops(startDate, endDate, shopsPage, shopsPerPage, 'orders'),
                fetchComparison(startDate, endDate),
                fetchPeakHours(startDate, endDate)
            ]);

            setKpi(kpiData);
            setOrdersTrend(ordersTrendData);
            setRevenueTrend(revenueTrendData);
            setCoffeeShops(shopsData);
            setComparison(comparisonData);
            setPeakHours(peakHoursData);

            await loadForecast(rangeId, forecastDays);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(dateRange);
    }, [dateRange, shopsPage]);

    useEffect(() => {
        if (!loading && dateRange) {
            loadForecast(dateRange, forecastDays);
        }
    }, [forecastDays]);

    const handleDateRangeChange = (rangeId) => {
        setDateRange(rangeId);
        setShopsPage(1);
        setSearchQuery('');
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
            <header className="bg-black border-b border-neutral-800">
                <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-black border-2 border-white px-3 py-2 flex items-center gap-2">
                            <h1 className="text-xl text-white font-bold tracking-tight">КОФЕИН.Аналитика</h1>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {!showShopAnalytics ? (
                    <>
                        {activeTab === 'forecast' ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-neutral-400">Прогноз заказов</h3>
                                        <ShoppingCart className="text-cyan-400" size={24} />
                                    </div>
                                    <div className="text-3xl text-white mb-1">{forecastKPIs.totalOrders.toLocaleString()} заказов</div>
                                    <div className="text-sm text-neutral-500">на следующие {forecastDays} дней</div>
                                    <div className="mt-2 text-xs text-cyan-400/70">⚠️ Прогноз, не фактические данные</div>
                                </div>

                                <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-neutral-400">Прогноз выручки</h3>
                                        <Wallet className="text-cyan-400" size={24} />
                                    </div>
                                    <div className="text-3xl text-white mb-1">₽{forecastKPIs.totalRevenue.toLocaleString()}</div>
                                    <div className="text-sm text-neutral-500">на следующие {forecastDays} дней</div>
                                    <div className="mt-2 text-xs text-cyan-400/70">⚠️ Прогноз, не фактические данные</div>
                                </div>

                                <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="text-neutral-400">Прогноз среднего чека</h3>
                                        <TrendingUp className="text-cyan-400" size={24} />
                                    </div>
                                    <div className="text-3xl text-white mb-1">₽{forecastKPIs.averageCheck.toLocaleString()}</div>
                                    <div className="text-sm text-neutral-500">на основе скользящего среднего</div>
                                    <div className="mt-2 text-xs text-cyan-400/70">⚠️ Прогноз, не фактические данные</div>
                                </div>
                            </div>
                        ) : (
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
                        )}

                        <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="w-full">
                            <Tabs.List className="flex gap-2 border-b border-neutral-800 mb-6 flex-wrap">
                                <Tabs.Trigger value="orders" className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors">Заказы</Tabs.Trigger>
                                <Tabs.Trigger value="revenue" className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors">Выручка</Tabs.Trigger>
                                <Tabs.Trigger value="shops" className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors">Кофейни</Tabs.Trigger>
                                <Tabs.Trigger value="hours" className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors">Часы пик</Tabs.Trigger>
                                <Tabs.Trigger value="forecast" className="px-4 py-2 text-neutral-400 data-[state=active]:text-cyan-400 data-[state=active]:border-b-2 data-[state=active]:border-cyan-400 transition-colors">Прогноз</Tabs.Trigger>
                                {!isShopForecastTab && activeTab !== 'forecast' && (
                                    <div className="ml-auto">
                                        <DateRangePicker
                                            currentRange={dateRange}
                                            onRangeChange={handleDateRangeChange}
                                        />
                                    </div>
                                )}
                            </Tabs.List>

                            <Tabs.Content value="orders">
                                <OrdersChart
                                    data={ordersTrend}
                                    onPointClick={handleChartClick}
                                />
                            </Tabs.Content>

                            <Tabs.Content value="revenue">
                                <RevenueChart
                                    data={revenueTrend}
                                    onPointClick={handleRevenueChartClick}
                                />
                            </Tabs.Content>

                            <Tabs.Content value="shops">
                                <div className="flex gap-6 items-stretch">
                                    <div className="w-7/12 flex flex-col">
                                        {/* Поиск */}
                                        <div className="mb-4">
                                            <input
                                                type="text"
                                                placeholder="🔍 Поиск кофейни по названию..."
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                                            />
                                        </div>

                                        <CoffeeShopsTable
                                            data={paginatedShops}
                                            onShopClick={handleShopClick}
                                        />

                                        {/* Пагинация */}
                                        {totalPages > 1 && (
                                            <div className="flex justify-center gap-2 mt-4">
                                                <button
                                                    onClick={() => handleShopsPageChange(shopsPage - 1)}
                                                    disabled={shopsPage === 1}
                                                    className="px-3 py-1 bg-neutral-800 border border-neutral-700 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-700 transition"
                                                >
                                                    ← Назад
                                                </button>
                                                <span className="px-3 py-1 text-neutral-400">
                                                    Страница {shopsPage} из {totalPages}
                                                </span>
                                                <button
                                                    onClick={() => handleShopsPageChange(shopsPage + 1)}
                                                    disabled={shopsPage === totalPages}
                                                    className="px-3 py-1 bg-neutral-800 border border-neutral-700 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-700 transition"
                                                >
                                                    Вперед →
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="w-5/12 flex">
                                        <div className="bg-neutral-800 rounded-lg shadow-lg border border-neutral-700 overflow-hidden w-full flex flex-col">
                                            <div className="flex-1" style={{ minHeight: '500px' }}>
                                                <CoffeeShopsMap
                                                    shops={paginatedShops}
                                                    onShopClick={handleShopClick}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Tabs.Content>

                            <Tabs.Content value="hours">
                                <PeakHoursChart
                                    data={peakHours}
                                    onBarClick={handleHourBarClick}
                                />
                            </Tabs.Content>

                            <Tabs.Content value="forecast" className="space-y-8">
                                <div className="flex items-center justify-end gap-4">
                                    <span className="text-neutral-400 text-sm">Период прогноза:</span>
                                    <div className="flex gap-2 bg-neutral-800 rounded-lg p-1 border border-neutral-700">
                                        <button
                                            onClick={() => setForecastDays(7)}
                                            className={`px-4 py-1.5 rounded-md text-sm transition-all ${forecastDays === 7 ? 'bg-cyan-400 text-black font-medium' : 'text-neutral-400 hover:text-white'}`}
                                        >Неделя</button>
                                        <button
                                            onClick={() => setForecastDays(30)}
                                            className={`px-4 py-1.5 rounded-md text-sm transition-all ${forecastDays === 30 ? 'bg-cyan-400 text-black font-medium' : 'text-neutral-400 hover:text-white'}`}
                                        >Месяц</button>
                                    </div>
                                </div>
                                <ForecastChart data={ordersForecast} title="Прогноз заказов" />
                                <ForecastChart data={revenueForecast} title="Прогноз выручки" />
                            </Tabs.Content>
                        </Tabs.Root>
                    </>
                ) : (
                    <ShopAnalyticsPage
                        shop={selectedShop}
                        dateRange={dateRange}
                        onBack={handleBackToGlobal}
                        onTabChange={(isForecast) => setIsShopForecastTab(isForecast)}
                    />
                )}

                <AnalyticsModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    title={`Топ-5 кофеен по заказам за ${selectedDate}`}
                    items={topCoffeeShops}
                    onItemClick={handleModalItemClick}
                    valueKey="orders"
                    valueLabel="зак."
                    isClickable={true}
                />

                <AnalyticsModal
                    isOpen={isRevenueModalOpen}
                    onClose={() => setIsRevenueModalOpen(false)}
                    title={`Топ-5 кофеен по выручке за ${selectedRevenueDate}`}
                    items={topRevenueShops}
                    onItemClick={handleModalItemClick}
                    valueKey="revenue"
                    valueLabel=""
                    isClickable={true}
                />

                <AnalyticsModal
                    isOpen={isHourModalOpen}
                    onClose={() => setIsHourModalOpen(false)}
                    title={`Топ-5 кофеен по заказам в ${selectedHour}`}
                    items={topShopsByHour}
                    onItemClick={handleModalItemClick}
                    valueKey="orders"
                    valueLabel="зак."
                    isClickable={true}
                />
            </main>
        </div>
    );
}