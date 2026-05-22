import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

export function OrdersChart({ data, onPointClick }) {

    console.log('OrdersChart received data:', data);

    // Защита от undefined/null
    if (!data || !data.labels || !data.values || data.labels.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">
                    Динамика заказов
                </h3>

                <div className="text-neutral-400 text-center py-12">
                    Нет данных за выбранный период
                </div>
            </div>
        );
    }

    // Подготовка данных
    const chartData = data.labels
        .map((label, index) => {

            // MM/DD/YYYY
            const [month, day, year] = label.split('/');

            const dateObj = new Date(year, month - 1, day);

            return {
                originalDate: dateObj,
                date: `${day}.${month}.${year}`,
                orders: data.values[index]
            };
        })
        .sort((a, b) => a.originalDate - b.originalDate);

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">

            <h3 className="text-xl text-white mb-4">
                Динамика заказов
            </h3>

            <ResponsiveContainer width="100%" height={300}>

                <LineChart
                    data={chartData}

                    onClick={(state) => {

                        // activePayload = ближайшая точка
                        const payload = state?.activePayload?.[0]?.payload;

                        if (!payload) return;

                        console.log('Clicked date:', payload.date);

                        if (onPointClick) {
                            onPointClick(payload.date);
                        }
                    }}
                >

                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#404040"
                    />

                    <XAxis
                        dataKey="date"
                        stroke="#a3a3a3"
                    />

                    <YAxis
                        stroke="#a3a3a3"
                    />

                    <Tooltip
                        cursor={{
                            stroke: '#22d3ee',
                            strokeWidth: 1
                        }}
                        content={({ active, payload, label }) => {
                            if (!active || !payload || !payload.length) return null;
                            return (
                                <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-3 shadow-lg">
                                    <div className="text-white text-sm font-medium mb-1">
                                        {label}
                                    </div>
                                    <div className="text-cyan-400 text-sm">
                                        Заказы: {payload[0].value}
                                    </div>
                                    <div className="text-neutral-400 text-xs mt-2 pt-1 border-t border-neutral-700">
                                        💡 Нажмите для детализации
                                    </div>
                                </div>
                            );
                        }}
                    />

                    <Line
                        type="monotone"
                        dataKey="orders"
                        stroke="#22d3ee"
                        strokeWidth={2}

                        // обычные точки
                        dot={{
                            r: 3,
                            stroke: '#fff',
                            strokeWidth: 2,
                            fill: '#22d3ee',
                            cursor: 'pointer'
                        }}

                        // активная точка при hover
                        activeDot={{
                            r: 6,
                            stroke: '#fff',
                            strokeWidth: 2,
                            fill: '#22d3ee',
                            cursor: 'pointer'
                        }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}