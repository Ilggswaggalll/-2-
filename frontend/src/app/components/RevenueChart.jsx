import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

export function RevenueChart({ data, onPointClick }) {

    console.log('RevenueChart received data:', data);

    // Защита от undefined/null
    if (!data || !data.labels || !data.values || data.labels.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">Динамика выручки</h3>
                <div className="text-neutral-400 text-center py-12">Нет данных за выбранный период</div>
            </div>
        );
    }

    // Подготовка данных
    const chartData = data.labels
        .map((label, index) => {
            const [month, day, year] = label.split('/');
            const dateObj = new Date(year, month - 1, day);
            return {
                originalDate: dateObj,
                date: `${day}.${month}.${year}`,
                revenue: data.values[index]
            };
        })
        .sort((a, b) => a.originalDate - b.originalDate);

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <h3 className="text-xl text-white mb-4">Динамика выручки</h3>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart
                    data={chartData}
                    onClick={(state) => {
                        const payload = state?.activePayload?.[0]?.payload;
                        if (!payload) return;
                        console.log('Clicked date:', payload.date);
                        if (onPointClick) {
                            onPointClick(payload.date);
                        }
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                    <XAxis dataKey="date" stroke="#a3a3a3" />
                    <YAxis stroke="#a3a3a3" />

                    <Tooltip
                        cursor={{
                            stroke: '#22d3ee',
                            strokeWidth: 1
                        }}
                        content={({ active, payload, label }) => {
                            if (!active || !payload || !payload.length) return null;
                            const revenueValue = payload[0].value;
                            return (
                                <div className="bg-neutral-800 border border-neutral-700 rounded-lg p-3 shadow-lg">
                                    <div className="text-white text-sm font-medium mb-1">
                                        {label}
                                    </div>
                                    <div className="text-cyan-400 text-sm">
                                        Выручка: ₽{revenueValue.toLocaleString()}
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
                        dataKey="revenue"
                        stroke="#22d3ee"
                        strokeWidth={2}
                        dot={{
                            r: 3,
                            stroke: '#fff',
                            strokeWidth: 2,
                            fill: '#22d3ee',
                            cursor: 'pointer'
                        }}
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