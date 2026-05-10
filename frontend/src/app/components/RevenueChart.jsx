import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function RevenueChart({ data }) {
    if (!data || !data.labels || !data.values || data.labels.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">Динамика выручки</h3>
                <div className="text-neutral-400 text-center py-12">Нет данных за выбранный период</div>
            </div>
        );
    }

    const chartData = data.labels
        .map((label, index) => {
            const [month, day, year] = label.split('/');
            const dateObj = new Date(year, month - 1, day);
            const formattedDate = `${day}.${month}.${year}`;

            return {
                originalDate: dateObj,
                date: formattedDate,
                revenue: data.values[index]
            };
        })
        .sort((a, b) => a.originalDate - b.originalDate);

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <h3 className="text-xl text-white mb-4">Динамика выручки</h3>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                    <XAxis dataKey="date" stroke="#a3a3a3" />
                    <YAxis stroke="#a3a3a3" />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040', borderRadius: '0.5rem', color: '#fff' }}
                        formatter={(value) => [`₽${value.toLocaleString()}`, 'Выручка']}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="#22d3ee" strokeWidth={2} dot={{ fill: '#22d3ee' }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}