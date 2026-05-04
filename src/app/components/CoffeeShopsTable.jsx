/**
 * Coffee Shops Table component
 * @param {Object} props
 * @param {Array<{name: string, orders: number, revenue: number}>} props.data - Table data
 * @returns {JSX.Element}
 */
export function CoffeeShopsTable({ data }) {
  const maxOrders = Math.max(...data.map(shop => shop.orders));

  return (
    <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
      <h3 className="text-xl text-white mb-4">Рейтинг кофеен</h3>
      <div className="space-y-4">
        {data.map((shop, index) => (
          <div key={shop.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-lg text-cyan-400 w-6">{index + 1}</span>
                <span className="text-white">{shop.name}</span>
              </div>
              <div className="text-right">
                <div className="text-white">{shop.orders} заказов</div>
                <div className="text-sm text-neutral-400">₽{shop.revenue.toLocaleString()}</div>
              </div>
            </div>
            <div className="bg-neutral-700 rounded-full h-2 overflow-hidden">
              <div
                className="bg-cyan-400 h-full transition-all duration-300"
                style={{ width: `${(shop.orders / maxOrders) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

