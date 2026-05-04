import { useState } from 'react';
import { Coffee, ShoppingCart, TrendingUp, Wallet } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import { KPICard } from './components/KPICard.jsx';
import { DateRangePicker } from './components/DateRangePicker.jsx';
import { OrdersChart } from './components/OrdersChart.jsx';
import { RevenueChart } from './components/RevenueChart.jsx';
import { ProductsChart } from './components/ProductsChart.jsx';
import { CoffeeShopsTable } from './components/CoffeeShopsTable.jsx';
import { PeakHoursChart } from './components/PeakHoursChart.jsx';

// Mock data
const ordersData = [
  { date: '28.04', orders: 145 },
  { date: '29.04', orders: 168 },
  { date: '30.04', orders: 132 },
  { date: '01.05', orders: 189 },
  { date: '02.05', orders: 176 },
  { date: '03.05', orders: 203 },
];

const revenueData = [
  { date: '28.04', revenue: 43500 },
  { date: '29.04', revenue: 50400 },
  { date: '30.04', revenue: 39600 },
  { date: '01.05', revenue: 56700 },
  { date: '02.05', revenue: 52800 },
  { date: '03.05', revenue: 60900 },
];

const productsData = [
  { name: 'Капучино', count: 342 },
  { name: 'Латте', count: 298 },
  { name: 'Эспрессо', count: 267 },
  { name: 'Американо', count: 245 },
  { name: 'Раф', count: 189 },
  { name: 'Флэт Уайт', count: 156 },
  { name: 'Какао', count: 134 },
  { name: 'Матча Латте', count: 112 },
  { name: 'Холодный кофе', count: 98 },
  { name: 'Чай', count: 87 },
];

const coffeeShopsData = [
  { name: 'Кофейня на Невском', orders: 487, revenue: 146100 },
  { name: 'Кофейня на Садовой', orders: 423, revenue: 126900 },
  { name: 'Кофейня на Пушкинской', orders: 398, revenue: 119400 },
  { name: 'Кофейня на Литейном', orders: 367, revenue: 110100 },
  { name: 'Кофейня на Рубинштейна', orders: 312, revenue: 93600 },
];

const peakHoursData = [
  { hour: '7:00', orders: 23 },
  { hour: '8:00', orders: 67 },
  { hour: '9:00', orders: 89 },
  { hour: '10:00', orders: 112 },
  { hour: '11:00', orders: 98 },
  { hour: '12:00', orders: 134 },
  { hour: '13:00', orders: 156 },
  { hour: '14:00', orders: 145 },
  { hour: '15:00', orders: 123 },
  { hour: '16:00', orders: 98 },
  { hour: '17:00', orders: 87 },
  { hour: '18:00', orders: 76 },
];

/**
 * Main App component
 * @returns {JSX.Element}
 */
export default function App() {
  const [dateRange, setDateRange] = useState('week');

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
          <DateRangePicker onRangeChange={setDateRange} />
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <KPICard
            title="Всего заказов"
            value="1,013"
            icon={ShoppingCart}
            trend="+12% за неделю"
          />
          <KPICard
            title="Выручка"
            value="₽303,900"
            icon={Wallet}
            trend="+8% за неделю"
          />
          <KPICard
            title="Средний чек"
            value="₽300"
            icon={TrendingUp}
            trend="-2% за неделю"
          />
        </div>

        {/* Tabs */}
        <Tabs.Root defaultValue="orders" className="w-full">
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
              Товары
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
          </Tabs.List>

          <Tabs.Content value="orders">
            <OrdersChart data={ordersData} />
          </Tabs.Content>

          <Tabs.Content value="revenue">
            <RevenueChart data={revenueData} />
          </Tabs.Content>

          <Tabs.Content value="products">
            <ProductsChart data={productsData} />
          </Tabs.Content>

          <Tabs.Content value="shops">
            <CoffeeShopsTable data={coffeeShopsData} />
          </Tabs.Content>

          <Tabs.Content value="hours">
            <PeakHoursChart data={peakHoursData} />
          </Tabs.Content>
        </Tabs.Root>
      </main>
    </div>
  );
}

