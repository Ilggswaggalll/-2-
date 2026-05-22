/**
 * Coffee Shops Table component
 * @param {Object} props
 * @param {Array<{id: string, name: string, total_orders: number, total_revenue: number}>} props.data - Table data
 * @param {(shopId: string, shopName: string) => void} props.onShopClick - Callback when shop is clicked
 * @returns {JSX.Element}
 */
export function CoffeeShopsTable({ data, onShopClick }) {
    if (!data || !Array.isArray(data) || data.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-4 border border-neutral-700">
                <h3 className="text-lg text-white mb-3">Рейтинг кофеен</h3>
                <div className="text-neutral-400 text-center py-8 text-sm">Нет данных о кофейнях</div>
            </div>
        );
    }

    // Преобразуем строки в числа
    const shopsWithNumbers = data.map(shop => ({
        ...shop,
        total_orders: typeof shop.total_orders === 'string' ? parseInt(shop.total_orders) : shop.total_orders,
        total_revenue: typeof shop.total_revenue === 'string' ? parseInt(shop.total_revenue) : shop.total_revenue
    }));

    const maxOrders = Math.max(...shopsWithNumbers.map(shop => shop.total_orders || 0));

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-4 border border-neutral-700">
            <h3 className="text-lg text-white mb-3">Рейтинг кофеен</h3>
            <div className="space-y-2">
                {shopsWithNumbers.map((shop, index) => (
                    <div
                        key={shop.id || index}
                        className="cursor-pointer transition-all duration-200 hover:bg-neutral-700/50 rounded-lg p-2"
                        onClick={() => onShopClick(shop.id, shop.name, shop.description,
                            shop.address, shop.opening_time, shop.closing_time, shop.coffee_shop_image,
                            shop.latitude, shop.longitude)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="text-cyan-400 font-bold w-5 text-sm">{index + 1}</span>
                                <span className="text-white text-sm font-medium truncate max-w-[160px]">{shop.name || 'Без названия'}</span>
                            </div>
                            <div className="text-right text-xs">
                                <div className="text-white">{shop.total_orders || 0} зак.</div>
                                <div className="text-neutral-400">₽{(shop.total_revenue || 0).toLocaleString()}</div>
                            </div>
                        </div>
                        <div className="bg-neutral-700 rounded-full h-1.5 overflow-hidden mt-1">
                            <div
                                className="bg-cyan-400 h-full transition-all duration-300"
                                style={{ width: `${((shop.total_orders || 0) / maxOrders) * 100}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}