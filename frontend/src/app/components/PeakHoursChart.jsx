import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function PeakHoursChart({ data, onBarClick }) {
    if (!data || data.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">Распределение заказов по часам</h3>
                <div className="text-neutral-400 text-center py-12">Нет данных за выбранный период</div>
            </div>
        );
    }

    // Определяем формат данных и преобразуем
    let formattedData;

    // Если данные уже в формате { hour: "0:00", orders: number }
    if (data[0]?.hour?.includes(':') && data[0]?.orders !== undefined) {
        formattedData = data;
    }
    // Если данные в формате { hour: "2", orders_count: "2" } (сырые из репозитория)
    else {
        const hourMap = {};
        data.forEach(item => {
            hourMap[parseInt(item.hour)] = parseInt(item.orders_count || item.orders);
        });

        formattedData = [];
        for (let i = 0; i <= 23; i++) {
            formattedData.push({
                hour: `${i}:00`,
                orders: hourMap[i] || 0
            });
        }
    }

    // Обработчик клика по столбцу
    const handleBarClick = (payload) => {
        if (!payload || !payload.activePayload || !payload.activePayload[0]) return;

        const hourData = payload.activePayload[0].payload;
        const hourValue = hourData.hour;

        console.log('Clicked hour:', hourValue);

        if (onBarClick) {
            onBarClick(hourValue);
        }
    };

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <h3 className="text-xl text-white mb-4">Распределение заказов по часам</h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart
                    data={formattedData}
                    onClick={handleBarClick}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                    <XAxis dataKey="hour" stroke="#a3a3a3" />
                    <YAxis stroke="#a3a3a3" />
                    <Tooltip
                        cursor={{ fill: '#22d3ee', fillOpacity: 0.2 }}
                        contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040', borderRadius: '0.5rem', color: '#fff' }}
                        content={({ active, payload, label }) => {
                            if (!active || !payload || !payload.length) return null;
                            return (
                                <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-3 shadow-lg">
                                    <div className="text-white text-sm font-medium mb-1">
                                        {label}
                                    </div>
                                    <div className="text-cyan-400 text-sm">
                                        Заказов: {payload[0].value}
                                    </div>
                                    <div className="text-neutral-400 text-xs mt-2 pt-1 border-t border-neutral-700">
                                        💡 Нажмите для детализации
                                    </div>
                                </div>
                            );
                        }}
                    />
                    <Bar
                        dataKey="orders"
                        fill="#22d3ee"
                        cursor="pointer"
                        onMouseEnter={(data, index) => {
                            // можно добавить эффект при наведении
                        }}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}